import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendApiError, toApiError } from '../lib/api-error';
import { createEventSchema } from '../validation';

export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, date, endDate, location, category, image, maxAttendees } = createEventSchema.parse(req.body);
    const event = await prisma.event.create({
      data: {
        title, description, date,
        endDate: endDate ?? null,
        location, category, image,
        maxAttendees: maxAttendees ?? null,
        organizerId: req.user!.id,
      },
      include: {
        organizer: { select: { id: true, name: true, avatar: true } },
        _count: { select: { attendees: true } },
      },
    });
    res.status(201).json(event);
  } catch (error) {
    const apiError = toApiError(error, 'Failed to create event');
    sendApiError(res, apiError.statusCode, apiError.code, apiError.message, apiError.details);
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
  } catch {
    sendApiError(res, 500, 'EVENT_FETCH_FAILED', 'Failed to fetch events');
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
    if (!event) { sendApiError(res, 404, 'EVENT_NOT_FOUND', 'Event not found'); return; }
    res.json(event);
  } catch {
    sendApiError(res, 500, 'EVENT_FETCH_FAILED', 'Failed to fetch event');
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
  } catch {
    sendApiError(res, 500, 'EVENT_ATTENDANCE_FAILED', 'Failed to toggle attendance');
  }
};

export const deleteEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const event = await prisma.event.findUnique({ where: { id: String(req.params.id) } });
    if (!event || (event.organizerId !== req.user!.id && req.user!.role !== 'ADMIN')) {
      sendApiError(res, 403, 'NOT_AUTHORIZED', 'Not authorized'); return;
    }
    await prisma.event.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Event deleted' });
  } catch {
    sendApiError(res, 500, 'EVENT_DELETE_FAILED', 'Failed to delete event');
  }
};
