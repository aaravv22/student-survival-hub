import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export const createComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, images, roomNumber, hostelBlock } = req.body;
    const complaint = await prisma.complaint.create({
      data: {
        title, description, category, images: images || [],
        roomNumber, hostelBlock, userId: req.user!.id,
      },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create complaint' });
  }
};

export const getComplaints = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '12', status, category } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const where: any = {};

    // Non-admin users only see their own complaints
    if (req.user!.role !== 'ADMIN') where.userId = req.user!.id;
    if (status) where.status = status;
    if (category) where.category = category;

    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.complaint.count({ where }),
    ]);
    res.json({ complaints, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints' });
  }
};

export const getComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: String(req.params.id) },
      include: { user: { select: { id: true, name: true, avatar: true, email: true } } },
    });
    if (!complaint) { res.status(404).json({ message: 'Complaint not found' }); return; }
    if (complaint.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Not authorized' }); return;
    }
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaint' });
  }
};

export const updateComplaintStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user!.role !== 'ADMIN') {
      res.status(403).json({ message: 'Admin access required' }); return;
    }
    const { status, adminResponse } = req.body;
    const complaint = await prisma.complaint.update({
      where: { id: String(req.params.id) },
      data: {
        status,
        adminResponse,
        ...(status === 'RESOLVED' && { resolvedAt: new Date() }),
      },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update complaint' });
  }
};

export const deleteComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const complaint = await prisma.complaint.findUnique({ where: { id: String(req.params.id) } });
    if (!complaint || (complaint.userId !== req.user!.id && req.user!.role !== 'ADMIN')) {
      res.status(403).json({ message: 'Not authorized' }); return;
    }
    await prisma.complaint.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Complaint deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete complaint' });
  }
};
