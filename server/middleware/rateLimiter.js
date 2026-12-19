import rateLimit from 'express-rate-limit';

const WINDOW_MS = 15 * 60 * 1000;

export const createLoginLimiter = () => {
  const limiter = rateLimit({
    windowMs: WINDOW_MS,
    max: 10,
    keyGenerator: (req) => req.ip,
    handler: (req, res, next) => {
      res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
      });
    },
  });
  if (process.env.NODE_ENV === 'test') {
    limiter.max = 10000;
  }
  return limiter;
};

export const createForgotLimiter = () => {
  const limiter = rateLimit({
    windowMs: WINDOW_MS,
    max: 5,
    keyGenerator: (req) => req.ip,
    handler: (req, res, next) => {
      res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
      });
    },
  });
  if (process.env.NODE_ENV === 'test') {
    limiter.max = 10000;
  }
  return limiter;
};