const authService = require('../services/authService');

/**
 * @desc    Register a new user
 * @route   POST /api/v1/auth/signup
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const userData = await authService.registerUser(req.body);
    res.status(201).json({
      success: true,
      data: userData,
    });
  } catch (error) {
    if (error.message === 'User already exists' || error.message === 'Please include all fields') {
      res.status(400);
    }
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const userData = await authService.loginUser(email, password);
    res.status(200).json({
      success: true,
      data: userData,
    });
  } catch (error) {
    if (error.message === 'Invalid credentials') {
      res.status(401);
    }
    next(error);
  }
};

module.exports = {
  register,
  login,
};
