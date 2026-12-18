import mongoose from 'mongoose';

/**
 * Ensures MongoDB is connected before executing database-backed route handlers.
 */
const requireDbConnection = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database connection is unavailable. Verify MongoDB Atlas connectivity.',
    });
  }

  return next();
};

export default requireDbConnection;
