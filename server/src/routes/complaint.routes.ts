import { Router } from 'express';
import { createComplaint, getComplaints, getComplaint, updateComplaintStatus, deleteComplaint } from '../controllers/complaint.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getComplaints);
router.get('/:id', authenticate, getComplaint);
router.post('/', authenticate, createComplaint);
router.put('/:id/status', authenticate, authorizeAdmin, updateComplaintStatus);
router.delete('/:id', authenticate, deleteComplaint);

export { router as complaintRoutes };
