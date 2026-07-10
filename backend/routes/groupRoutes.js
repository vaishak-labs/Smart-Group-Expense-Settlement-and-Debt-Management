const express = require('express');
const router = express.Router();
const {
  createGroup,
  getUserGroups,
  getGroupDetails,
  inviteToGroup,
  getMyInvitations,
  respondToInvitation,
  deleteGroup,
} = require('../controllers/groupController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getUserGroups);
router.post('/', protect, createGroup);
router.get('/invitations/me', protect, getMyInvitations);
router.get('/:id', protect, getGroupDetails);
router.post('/:id/invitations', protect, inviteToGroup);
router.post('/:id/invitations/respond', protect, respondToInvitation);
router.delete('/:id', protect, deleteGroup);
router.post('/:id/delete', protect, deleteGroup);

module.exports = router;
