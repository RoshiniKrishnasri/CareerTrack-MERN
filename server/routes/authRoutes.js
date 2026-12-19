import { Router } from 'express';
import {
  forgotPassword,
  login,
  me,
  register,
  resetPassword,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { createLoginLimiter, createForgotLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', register);
router.post('/login', createLoginLimiter(), login);
router.post('/forgot-password', createForgotLimiter(), forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/me', authenticate, me);

export default router;
