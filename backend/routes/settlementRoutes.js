const express = require('express');
const router = express.Router();
const { getGroupSettlements } = require('../controllers/settlementController');
const { protect } = require('../middleware/authMiddleware');

// Route: /api/v1/settlements
router.get('/:groupId', protect, getGroupSettlements);

module.exports = router;
