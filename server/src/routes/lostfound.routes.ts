import { Router } from 'express';
import { createLostFound, getLostFoundItems, getLostFoundItem, updateLostFound, deleteLostFound } from '../controllers/lostfound.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getLostFoundItems);
router.get('/:id', getLostFoundItem);
router.post('/', authenticate, createLostFound);
router.put('/:id', authenticate, updateLostFound);
router.delete('/:id', authenticate, deleteLostFound);

export { router as lostFoundRoutes };
