const analyticsService = require('../services/analyticsService');

/**
 * @desc    Get analytics summary for logged in user
 * @route   GET /api/v1/analytics/summary
 * @access  Private
 */
const getAnalyticsSummary = async (req, res, next) => {
  try {
    const data = await analyticsService.getUserAnalyticsSummary(req.user._id);
    
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalyticsSummary,
};
