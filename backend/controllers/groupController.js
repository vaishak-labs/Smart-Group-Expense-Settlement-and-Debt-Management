const groupService = require('../services/groupService');

const createGroup = async (req, res, next) => {
  try {
    const group = await groupService.createGroup(req.body, req.user._id);
    res.status(201).json({ success: true, data: group });
  } catch (error) {
    next(error);
  }
};

const getUserGroups = async (req, res, next) => {
  try {
    const groups = await groupService.getUserGroups(req.user._id);
    res.status(200).json({ success: true, data: groups, count: groups.length });
  } catch (error) {
    next(error);
  }
};

const getGroupDetails = async (req, res, next) => {
  try {
    const group = await groupService.getGroupForUser(req.params.id, req.user._id);
    res.status(200).json({ success: true, data: group });
  } catch (error) {
    if (error.message === 'Group not found') {
      res.status(404);
    } else if (error.message === 'Not authorized to access this group') {
      res.status(403);
    }
    next(error);
  }
};

const inviteToGroup = async (req, res, next) => {
  try {
    const group = await groupService.inviteToGroup(req.params.id, req.user._id, req.body.email);
    res.status(200).json({ success: true, data: group, message: 'Invitation sent successfully' });
  } catch (error) {
    if (error.message === 'Group not found') {
      res.status(404);
    } else if (error.message === 'Only the group creator can manage sharing') {
      res.status(403);
    } else {
      res.status(400);
    }
    next(error);
  }
};

const getMyInvitations = async (req, res, next) => {
  try {
    const invitations = await groupService.getPendingInvitationsForUser(req.user._id);
    res.status(200).json({ success: true, data: invitations });
  } catch (error) {
    next(error);
  }
};

const respondToInvitation = async (req, res, next) => {
  try {
    const group = await groupService.respondToInvitation(req.params.id, req.user._id, req.body.action);
    res.status(200).json({ success: true, data: group, message: `Invitation ${req.body.action}ed successfully` });
  } catch (error) {
    if (error.message === 'Group not found' || error.message === 'Invitation not found') {
      res.status(404);
    } else {
      res.status(400);
    }
    next(error);
  }
};

const deleteGroup = async (req, res, next) => {
  try {
    await groupService.deleteGroup(req.params.id, req.user._id);
    res.status(200).json({ success: true, message: 'Group deleted successfully' });
  } catch (error) {
    if (error.message === 'Not authorized to delete this group') {
      res.status(403);
    } else if (error.message === 'Group not found') {
      res.status(404);
    }
    next(error);
  }
};

module.exports = {
  createGroup,
  getUserGroups,
  getGroupDetails,
  inviteToGroup,
  getMyInvitations,
  respondToInvitation,
  deleteGroup,
};
