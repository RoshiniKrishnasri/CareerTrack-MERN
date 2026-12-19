import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

const WINDOW_MS = 15 * 60 * 1000;

const keyForRequest = (req) => {
  const ip = ipKeyGenerator(req.ip);
  if (process.env.NODE_ENV === 'production') return ip;
  return `${ip}:${req.headers['x-test-key'] || ''}`;
};

export const createLoginLimiter = () => {
  const limiter = rateLimit({
    windowMs: WINDOW_MS,
    max: 10,
    keyGenerator: keyForRequest,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
      });
    },
  });
  return limiter;
};

export const createForgotLimiter = () => {
  const limiter = rateLimit({
    windowMs: WINDOW_MS,
    max: 5,
    keyGenerator: keyForRequest,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
      });
    },
  });
  return limiter;
};