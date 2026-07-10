const express = require('express');
const router = express.Router();
const { getAnalyticsSummary } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

// Route: /api/v1/analytics
router.get('/summary', protect, getAnalyticsSummary);

module.exports = router;
