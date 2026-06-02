import { Router } from 'express';
import { register, login, refreshToken, forgotPassword, resetPassword, verifyEmail, getMe, logout } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import rateLimit from 'express-rate-limit';

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    status: 'error',
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many attempts, try again later',
    },
  },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refreshToken);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/verify-email/:token', verifyEmail);
router.get('/me', authenticate, getMe);
router.post('/logout', authenticate, logout);

export { router as authRoutes };
