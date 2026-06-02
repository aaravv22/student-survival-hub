import { Router } from 'express';
import { getAdminStats, getAllUsers, updateUserRole, deleteUser, seedDemoContent } from '../controllers/admin.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorizeAdmin);
router.get('/stats', getAdminStats);
router.post('/seed-demo', seedDemoContent);
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

export { router as adminRoutes };
