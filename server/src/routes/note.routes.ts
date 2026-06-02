import { Router } from 'express';
import { createNote, getNotes, getNote, downloadNote, deleteNote, getSubjects } from '../controllers/note.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getNotes);
router.get('/subjects', getSubjects);
router.get('/:id', getNote);
router.post('/', authenticate, createNote);
router.post('/:id/download', downloadNote);
router.delete('/:id', authenticate, deleteNote);

export { router as noteRoutes };
