const jwt = require('jsonwebtoken');

/**
 * Generate JWT token for user
 * @param {string} userId - User ID
 * @returns {string} - JWT token
 */
const generateToken = (userId) => {
  const payload = {
    userId,
    iat: Math.floor(Date.now() / 1000)
  };
  
  const options = {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    issuer: 'wellness-platform',
    audience: 'wellness-users'
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, options);
};

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {object} - Decoded token payload
 */
const verifyToken = (token) => {
  const options = {
    issuer: 'wellness-platform',
    audience: 'wellness-users'
  };
  
  return jwt.verify(token, process.env.JWT_SECRET, options);
};

/**
 * Extract token from authorization header
 * @param {string} authHeader - Authorization header value
 * @returns {string|null} - Extracted token or null
 */
const extractTokenFromHeader = (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  return authHeader.substring(7);
};

module.exports = {
  generateToken,
  verifyToken,
  extractTokenFromHeader
};