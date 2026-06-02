import { Router } from 'express';
import { createEvent, getEvents, getEvent, toggleAttendance, deleteEvent } from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getEvents);
router.get('/:id', getEvent);
router.post('/', authenticate, createEvent);
router.post('/:id/attend', authenticate, toggleAttendance);
router.delete('/:id', authenticate, deleteEvent);

export { router as eventRoutes };
