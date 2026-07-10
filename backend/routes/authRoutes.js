const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

// Route: /api/v1/auth
router.post('/signup', register);
router.post('/login', login);

module.exports = router;
