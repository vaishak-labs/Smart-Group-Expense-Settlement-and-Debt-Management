const Group = require('../models/Group');
const Expense = require('../models/Expense');
const User = require('../models/User');

const sanitizeEmail = (email) => String(email || '').trim().toLowerCase();

const getGroupOrThrow = async (groupId) => {
  const group = await Group.findById(groupId)
    .populate('createdBy', 'name email')
    .populate('members', 'name email')
    .populate('pendingInvites.invitedBy', 'name email');

  if (!group) {
    throw new Error('Group not found');
  }

  return group;
};

const ensureGroupMember = (group, userId) => {
  const isMember = group.members.some((member) => member._id.toString() === userId.toString());
  if (!isMember) {
    throw new Error('Not authorized to access this group');
  }
};

const ensureGroupCreator = (group, userId) => {
  if (!group.createdBy || group.createdBy._id.toString() !== userId.toString()) {
    throw new Error('Only the group creator can manage sharing');
  }
};

const serializeGroup = (group) => ({
  _id: group._id,
  name: group.name,
  description: group.description || '',
  createdBy: group.createdBy,
  members: group.members,
  pendingInvites: group.pendingInvites.map((invite) => ({
    email: invite.email,
    invitedAt: invite.invitedAt,
    invitedBy: invite.invitedBy,
  })),
  createdAt: group.createdAt,
  updatedAt: group.updatedAt,
});

const createGroup = async (groupData, userId) => {
  if (!groupData.name) {
    throw new Error('Group name is required');
  }

  const group = await Group.create({
    name: groupData.name,
    description: groupData.description || '',
    createdBy: userId,
    members: [userId],
    pendingInvites: [],
  });

  return group;
};

const getUserGroups = async (userId) => {
  return Group.find({ members: userId })
    .populate('createdBy', 'name email')
    .populate('members', 'name email')
    .sort({ createdAt: -1 });
};

const getGroupForUser = async (groupId, userId) => {
  const group = await getGroupOrThrow(groupId);
  ensureGroupMember(group, userId);
  return serializeGroup(group);
};

const inviteToGroup = async (groupId, inviterId, email) => {
  const normalizedEmail = sanitizeEmail(email);
  if (!normalizedEmail) {
    throw new Error('Invite email is required');
  }

  const group = await getGroupOrThrow(groupId);
  ensureGroupCreator(group, inviterId);

  const invitedUser = await User.findOne({ email: normalizedEmail });
  if (!invitedUser) {
    throw new Error('No registered user found with that email');
  }

  if (invitedUser._id.toString() === inviterId.toString()) {
    throw new Error('You are already part of this group');
  }

  const isMember = group.members.some((member) => member._id.toString() === invitedUser._id.toString());
  if (isMember) {
    throw new Error('That user is already a member of this group');
  }

  const hasPendingInvite = group.pendingInvites.some((invite) => invite.email === normalizedEmail);
  if (hasPendingInvite) {
    throw new Error('That user already has a pending invitation');
  }

  group.pendingInvites.push({ email: normalizedEmail, invitedBy: inviterId });
  await group.save();

  const updatedGroup = await getGroupOrThrow(groupId);
  return serializeGroup(updatedGroup);
};

const getPendingInvitationsForUser = async (userId) => {
  const user = await User.findById(userId).select('email name');
  if (!user) {
    throw new Error('User not found');
  }

  const normalizedEmail = sanitizeEmail(user.email);
  const groups = await Group.find({ 'pendingInvites.email': normalizedEmail })
    .populate('createdBy', 'name email')
    .populate('pendingInvites.invitedBy', 'name email')
    .sort({ updatedAt: -1 });

  return groups.map((group) => {
    const invite = group.pendingInvites.find((item) => item.email === normalizedEmail);
    return {
      groupId: group._id,
      groupName: group.name,
      groupDescription: group.description || '',
      invitedAt: invite?.invitedAt,
      invitedBy: invite?.invitedBy || group.createdBy,
      createdBy: group.createdBy,
    };
  });
};

const respondToInvitation = async (groupId, userId, action) => {
  if (!['accept', 'reject'].includes(action)) {
    throw new Error('Invalid invitation response');
  }

  const user = await User.findById(userId).select('email');
  if (!user) {
    throw new Error('User not found');
  }

  const normalizedEmail = sanitizeEmail(user.email);
  const group = await Group.findById(groupId);
  if (!group) {
    throw new Error('Group not found');
  }

  const inviteIndex = group.pendingInvites.findIndex((invite) => invite.email === normalizedEmail);
  if (inviteIndex === -1) {
    throw new Error('Invitation not found');
  }

  group.pendingInvites.splice(inviteIndex, 1);

  if (action === 'accept') {
    const alreadyMember = group.members.some((memberId) => memberId.toString() === userId.toString());
    if (!alreadyMember) {
      group.members.push(userId);
    }
  }

  await group.save();
  return getGroupForUser(groupId, userId);
};

const deleteGroup = async (groupId, userId) => {
  const group = await Group.findById(groupId);

  if (!group) {
    throw new Error('Group not found');
  }

  const isMember = group.members.some((memberId) => memberId.toString() === userId.toString());
  const isCreator = group.createdBy && group.createdBy.toString() === userId.toString();

  if (!isMember && !isCreator) {
    throw new Error('Not authorized to delete this group');
  }

  await Expense.deleteMany({ groupId });
  await group.deleteOne();
  return true;
};

module.exports = {
  createGroup,
  getUserGroups,
  getGroupForUser,
  inviteToGroup,
  getPendingInvitationsForUser,
  respondToInvitation,
  deleteGroup,
};
