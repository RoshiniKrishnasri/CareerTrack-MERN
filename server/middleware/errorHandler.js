/**
 * Handles unmatched API routes.
 */
export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Centralized Express error handler with clean Mongoose validation formatting.
 */
export const errorHandler = (err, _req, res, _next) => {
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'This record already exists.',
    });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation failed.',
      errors,
    });
  }

  if (err.name === 'CastError') {
    if (err.path === 'salary') {
      return res.status(400).json({
        success: false,
        message: 'Salary must be a valid number.',
      });
    }
    if (err.path === 'applicationDate' || err.path === 'interviewDate') {
      return res.status(400).json({
        success: false,
        message: `Please provide a valid date for ${err.path}.`,
      });
    }
    return res.status(400).json({
      success: false,
      message: 'Invalid resource identifier or field format.',
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request payload.',
    });
  }

  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (statusCode >= 500) {
    console.error('[CareerTrack Error]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message: isProd && statusCode >= 500 ? 'Internal server error.' : err.message || 'Server error.',
  });
};
