const settlementService = require('../services/settlementService');
const Group = require('../models/Group');

/**
 * @desc    Get optimized settlement transactions for a group
 * @route   GET /api/v1/settlements/:groupId
 * @access  Private
 */
const getGroupSettlements = async (req, res, next) => {
  try {
    const { groupId } = req.params;

    if (!groupId) {
      res.status(400);
      throw new Error('Group ID is required');
    }

    const group = await Group.findById(groupId);
    
    if (!group) {
      res.status(404);
      throw new Error('Group not found');
    }

    // Check if user is a member of the group
    if (!group.members.some(member => member.toString() === req.user._id.toString())) {
      res.status(403);
      throw new Error('Not authorized to access this group');
    }

    const transactions = await settlementService.calculateOptimizedSettlement(groupId);

    res.status(200).json({
      success: true,
      data: transactions,
    });
  } catch (error) {
    next(error); // Pass to global error handler
  }
};

module.exports = {
  getGroupSettlements,
};
