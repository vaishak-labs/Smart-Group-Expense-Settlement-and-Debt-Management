const express = require('express');
const router = express.Router();
const { loadSampleData, deleteSampleData } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Route: /api/v1/users
router.post('/sample-data', protect, loadSampleData);
router.delete('/sample-data', protect, deleteSampleData);

module.exports = router;
