import { Router } from 'express';
import { getProfile, updateProfile, getUsers } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getUsers);
router.get('/:id', getProfile);
router.put('/profile', authenticate, updateProfile);

export { router as userRoutes };
