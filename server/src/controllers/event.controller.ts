import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, date, endDate, location, category, image, maxAttendees } = req.body;
    const event = await prisma.event.create({
      data: {
        title, description, date: new Date(date),
        endDate: endDate ? new Date(endDate) : null,
        location, category, image,
        maxAttendees: maxAttendees ? parseInt(maxAttendees) : null,
        organizerId: req.user!.id,
      },
      include: {
        organizer: { select: { id: true, name: true, avatar: true } },
        _count: { select: { attendees: true } },
      },
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create event' });
  }
};

export const getEvents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '12', category, search, upcoming } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const where: any = { isActive: true };
    if (category) where.category = category;
    if (upcoming === 'true') where.date = { gte: new Date() };
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        include: {
          organizer: { select: { id: true, name: true, avatar: true } },
          _count: { select: { attendees: true } },
        },
        orderBy: { date: 'asc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.event.count({ where }),
    ]);
    res.json({ events, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch events' });
  }
};

export const getEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const event = await prisma.event.findUnique({
      where: { id: String(req.params.id) },
      include: {
        organizer: { select: { id: true, name: true, avatar: true, email: true } },
        attendees: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
          take: 20,
        },
        _count: { select: { attendees: true } },
      },
    });
    if (!event) { res.status(404).json({ message: 'Event not found' }); return; }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch event' });
  }
};

export const toggleAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const eventId = String(req.params.id);
    const existing = await prisma.eventAttendee.findUnique({
      where: { userId_eventId: { userId: req.user!.id, eventId } },
    });
    if (existing) {
      await prisma.eventAttendee.delete({ where: { id: existing.id } });
      res.json({ message: 'Left event', attending: false });
    } else {
      await prisma.eventAttendee.create({ data: { userId: req.user!.id, eventId } });
      res.json({ message: 'Joined event', attending: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle attendance' });
  }
};

export const deleteEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const event = await prisma.event.findUnique({ where: { id: String(req.params.id) } });
    if (!event || (event.organizerId !== req.user!.id && req.user!.role !== 'ADMIN')) {
      res.status(403).json({ message: 'Not authorized' }); return;
    }
    await prisma.event.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete event' });
  }
};
