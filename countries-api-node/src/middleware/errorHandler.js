const logger = require('../utils/logger');

/**
 * Global error handling middleware
 * This middleware should be the last middleware in the application
 */
const errorHandler = (err, req, res, next) => {
  logger.error(`Error handling request ${req.method} ${req.originalUrl}:`, err.message);
  logger.errorWithStack('Full error details:', err);

  // Default error
  let error = { ...err };
  error.message = err.message;

  // Validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = {
      statusCode: 400,
      message: 'Validation Error',
      errors: message
    };
  }

  // Duplicate key error
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = {
      statusCode: 400,
      message
    };
  }

  // Cast error
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = {
      statusCode: 404,
      message
    };
  }

  // Axios errors (for external API calls)
  if (err.response) {
    logger.error('External API error:', {
      status: err.response.status,
      statusText: err.response.statusText,
      data: err.response.data
    });
    
    error = {
      statusCode: err.response.status || 502,
      message: 'External API error',
      error: err.response.statusText || 'Bad Gateway'
    };
  }

  // Network errors
  if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
    error = {
      statusCode: 503,
      message: 'Service unavailable',
      error: 'Unable to connect to external service'
    };
  }

  // Timeout errors
  if (err.code === 'ECONNABORTED') {
    error = {
      statusCode: 504,
      message: 'Gateway timeout',
      error: 'Request to external service timed out'
    };
  }

  // Set default status code if not set
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  // Log the error with context
  logger.error(`Sending error response: ${statusCode} - ${message}`, {
    statusCode,
    message,
    path: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      details: error 
    }),
    timestamp: new Date().toISOString(),
    path: req.originalUrl
  });
};

module.exports = errorHandler;
