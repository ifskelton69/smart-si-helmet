const logger = require('../utils/logger');

function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  logger.error(err.message || 'Unhandled server error', {
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      message: `Duplicate value for ${field}. Record already exists.`,
    });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({ message: 'Validation error', errors });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid identifier for ${err.path}.` });
  }

  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
}

module.exports = {
  notFound,
  errorHandler,
};
