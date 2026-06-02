import { Router } from 'express';
import { createInternship, getInternships, getInternship, deleteInternship } from '../controllers/internship.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getInternships);
router.get('/:id', getInternship);
router.post('/', authenticate, createInternship);
router.delete('/:id', authenticate, deleteInternship);

export { router as internshipRoutes };
