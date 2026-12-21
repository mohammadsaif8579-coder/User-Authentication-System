import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import {
  deleteUser,
  getAdminDashboard,
  listAdminActivity,
  listUsers,
  updateUserRole,
} from '../controllers/adminController.js';

const router = Router();

router.use(requireAuth, requireAdmin);
router.get('/dashboard', getAdminDashboard);
router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/activity', listAdminActivity);

export default router;
