import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  activityHistory,
  changePassword,
  login,
  logout,
  me,
  register,
  securityStatus,
  updateProfile,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' },
});

router.post('/register', authRateLimit, register);
router.post('/login', authRateLimit, login);
router.get('/me', requireAuth, me);
router.patch('/profile', requireAuth, updateProfile);
router.get('/security', requireAuth, securityStatus);
router.put('/password', requireAuth, changePassword);
router.get('/activity', requireAuth, activityHistory);
router.post('/logout', logout);

export default router;
