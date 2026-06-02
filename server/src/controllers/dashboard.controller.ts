import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [
      totalListings,
      notesUploaded,
      eventsJoined,
      savedPosts,
      complaintsRaised,
      recentProducts,
      recentNotes,
    ] = await Promise.all([
      prisma.product.count({ where: { isActive: true, isSold: false } }),
      prisma.note.count(),
      prisma.event.count({ where: { isActive: true, date: { gte: new Date() } } }),
      prisma.savedPost.count(),
      prisma.complaint.count(),
      prisma.product.findMany({
        where: { isActive: true, isSold: false },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, title: true, price: true, category: true, createdAt: true, views: true },
      }),
      prisma.note.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, title: true, subject: true, downloads: true, createdAt: true },
      }),
    ]);

    // Category breakdown for chart
    const categoryBreakdown = await prisma.product.groupBy({
      by: ['category'],
      where: { isActive: true, isSold: false },
      _count: { category: true },
    });

    // Monthly activity (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyProducts = await prisma.product.findMany({
      where: { isActive: true, isSold: false, createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    });

    const monthlyData: { [key: string]: number } = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyData[key] = 0;
    }
    monthlyProducts.forEach(p => {
      const key = p.createdAt.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (monthlyData[key] !== undefined) monthlyData[key]++;
    });

    res.json({
      stats: { totalListings, notesUploaded, eventsJoined, savedPosts, complaintsRaised },
      recentProducts,
      recentNotes,
      categoryBreakdown: categoryBreakdown.map(c => ({ category: c.category, count: c._count.category })),
      monthlyActivity: Object.entries(monthlyData).map(([month, count]) => ({ month, count })),
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard data' });
  }
};
