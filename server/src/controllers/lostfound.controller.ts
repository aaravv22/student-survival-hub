import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export const createLostFound = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, type, images, location, date, contactInfo } = req.body;
    const item = await prisma.lostFoundItem.create({
      data: {
        title, description, type, images: images || [], location,
        date: date ? new Date(date) : null, contactInfo, userId: req.user!.id,
      },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create item' });
  }
};

export const getLostFoundItems = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '12', type, status, search } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const where: any = {};
    if (type) where.type = type;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await Promise.all([
      prisma.lostFoundItem.findMany({
        where,
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.lostFoundItem.count({ where }),
    ]);
    res.json({ items, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch items' });
  }
};

export const getLostFoundItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await prisma.lostFoundItem.findUnique({
      where: { id: String(req.params.id) },
      include: { user: { select: { id: true, name: true, avatar: true, email: true, phone: true } } },
    });
    if (!item) { res.status(404).json({ message: 'Item not found' }); return; }
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch item' });
  }
};

export const updateLostFound = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.lostFoundItem.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || existing.userId !== req.user!.id) {
      res.status(403).json({ message: 'Not authorized' }); return;
    }
    const item = await prisma.lostFoundItem.update({
      where: { id: String(req.params.id) },
      data: req.body,
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update item' });
  }
};

export const deleteLostFound = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.lostFoundItem.findUnique({ where: { id: String(req.params.id) } });
    if (!existing || (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN')) {
      res.status(403).json({ message: 'Not authorized' }); return;
    }
    await prisma.lostFoundItem.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete item' });
  }
};
