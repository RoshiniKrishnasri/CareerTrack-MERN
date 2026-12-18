import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Reports API uptime and live MongoDB connection state.
 */
export const getHealthStatus = (_req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    service: 'CareerTrack API',
    database: {
      connected: readyState === 1,
      state: READY_STATE_LABELS[readyState] || 'unknown',
    },
    timestamp: new Date().toISOString(),
  });
};
