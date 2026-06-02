import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { demoCredentials, seedDemoData } from '../services/demoSeed.service';

export const getAdminStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [users, products, notes, events, internships, complaints, pendingComplaints] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.note.count(),
      prisma.event.count(),
      prisma.internship.count(),
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: 'PENDING' } }),
    ]);

    // Users registered per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const recentUsers = await prisma.user.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    });

    const monthlyUsers: { [key: string]: number } = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString('default', { month: 'short' });
      monthlyUsers[key] = 0;
    }
    recentUsers.forEach(u => {
      const key = u.createdAt.toLocaleString('default', { month: 'short' });
      if (monthlyUsers[key] !== undefined) monthlyUsers[key]++;
    });

    res.json({
      stats: { users, products, notes, events, internships, complaints, pendingComplaints },
      monthlyUsers: Object.entries(monthlyUsers).map(([month, count]) => ({ month, count })),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin stats' });
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '20', search, role } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    if (role) where.role = role;
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true, email: true, name: true, avatar: true, role: true,
          college: true, isVerified: true, createdAt: true,
          _count: { select: { products: true, notes: true, complaints: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.user.count({ where }),
    ]);
    res.json({ users, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

export const updateUserRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { role } = req.body;
    const user = await prisma.user.update({
      where: { id: String(req.params.id) },
      data: { role },
      select: { id: true, email: true, name: true, role: true },
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user role' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.user.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

export const seedDemoContent = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const summary = await seedDemoData(prisma);
    res.status(201).json({
      message: 'Demo content seeded successfully',
      credentials: demoCredentials,
      summary,
    });
  } catch (error) {
    console.error('Seed demo content error:', error);
    res.status(500).json({ message: 'Failed to seed demo content' });
  }
};
