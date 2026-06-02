import { Router } from 'express';
import { toggleSavePost, getSavedPosts, checkSaved } from '../controllers/savedpost.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getSavedPosts);
router.get('/check', authenticate, checkSaved);
router.post('/toggle', authenticate, toggleSavePost);

export { router as savedPostRoutes };
