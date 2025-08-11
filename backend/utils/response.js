/**
 * Standardized API response utilities
 */

/**
 * Success response helper
 * @param {object} res - Express response object
 * @param {object} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @returns {object} - Response object
 */
const successResponse = (res, data = {}, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

/**
 * Error response helper
 * @param {object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {array} errors - Additional error details
 * @returns {object} - Response object
 */
const errorResponse = (res, message = 'An error occurred', statusCode = 500, errors = []) => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString()
  };
  
  if (errors.length > 0) {
    response.errors = errors;
  }
  
  // Include stack trace in development
  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    response.stack = new Error().stack;
  }
  
  return res.status(statusCode).json(response);
};

/**
 * Validation error response helper
 * @param {object} res - Express response object
 * @param {array} errors - Validation errors
 * @returns {object} - Response object
 */
const validationErrorResponse = (res, errors = []) => {
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
    timestamp: new Date().toISOString()
  });
};

/**
 * Not found response helper
 * @param {object} res - Express response object
 * @param {string} resource - Resource name that wasn't found
 * @returns {object} - Response object
 */
const notFoundResponse = (res, resource = 'Resource') => {
  return res.status(404).json({
    success: false,
    message: `${resource} not found`,
    timestamp: new Date().toISOString()
  });
};

/**
 * Unauthorized response helper
 * @param {object} res - Express response object
 * @param {string} message - Custom message
 * @returns {object} - Response object
 */
const unauthorizedResponse = (res, message = 'Access denied') => {
  return res.status(401).json({
    success: false,
    message,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
  unauthorizedResponse
};