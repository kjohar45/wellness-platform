const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return errorResponse(res, 'User with this email already exists', 400);
    }
    
    // Create new user
    const user = new User({
      email,
      password_hash: password // Will be hashed by pre-save middleware
    });
    
    await user.save();
    
    // Generate JWT token
    const token = generateToken(user._id.toString());
    
    successResponse(res, {
      token,
      user: {
        id: user._id,
        email: user.email,
        created_at: user.created_at
      }
    }, 'User registered successfully', 201);
    
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return errorResponse(res, 'Validation failed', 400, errors);
    }
    
    errorResponse(res, 'Registration failed. Please try again.', 500);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }
    
    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid email or password', 401);
    }
    
    // Generate JWT token
    const token = generateToken(user._id.toString());
    
    successResponse(res, {
      token,
      user: {
        id: user._id,
        email: user.email,
        created_at: user.created_at
      }
    }, 'Login successful');
    
  } catch (error) {
    console.error('Login error:', error);
    errorResponse(res, 'Login failed. Please try again.', 500);
  }
};

/**
 * Verify token and get current user
 * GET /api/auth/me
 */
const getCurrentUser = async (req, res) => {
  try {
    // User is already attached to req by auth middleware
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }
    
    successResponse(res, {
      user: {
        id: user._id,
        email: user.email,
        created_at: user.created_at
      }
    }, 'User retrieved successfully');
    
  } catch (error) {
    console.error('Get current user error:', error);
    errorResponse(res, 'Failed to retrieve user information', 500);
  }
};

/**
 * Refresh JWT token
 * POST /api/auth/refresh
 */
const refreshToken = async (req, res) => {
  try {
    // User is already authenticated by middleware
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }
    
    // Generate new token
    const token = generateToken(user._id.toString());
    
    successResponse(res, {
      token,
      user: {
        id: user._id,
        email: user.email,
        created_at: user.created_at
      }
    }, 'Token refreshed successfully');
    
  } catch (error) {
    console.error('Token refresh error:', error);
    errorResponse(res, 'Token refresh failed', 500);
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  refreshToken
};