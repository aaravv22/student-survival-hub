import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendApiError, toApiError } from '../lib/api-error';
import { createInternshipSchema } from '../validation';

export const createInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, company, description, location, type, stipend, duration, applyLink, deadline } = createInternshipSchema.parse(req.body);
    const internship = await prisma.internship.create({
      data: {
        title, company, description, location, type, stipend, duration, applyLink,
        deadline: deadline ?? null,
        postedById: req.user!.id,
      },
      include: { postedBy: { select: { id: true, name: true, avatar: true } } },
    });
    res.status(201).json(internship);
  } catch (error) {
    const apiError = toApiError(error, 'Failed to create internship');
    sendApiError(res, apiError.statusCode, apiError.code, apiError.message, apiError.details);
  }
};

export const getInternships = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '12', search, company, type } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const where: any = { isActive: true };
    if (company) where.company = { contains: company as string, mode: 'insensitive' };
    if (type) where.type = type;
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { company: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    const [internships, total] = await Promise.all([
      prisma.internship.findMany({
        where,
        include: { postedBy: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.internship.count({ where }),
    ]);
    res.json({ internships, pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) } });
  } catch {
    sendApiError(res, 500, 'INTERNSHIP_FETCH_FAILED', 'Failed to fetch internships');
  }
};

export const getInternship = async (req: Request, res: Response): Promise<void> => {
  try {
    const internship = await prisma.internship.findUnique({
      where: { id: String(req.params.id) },
      include: { postedBy: { select: { id: true, name: true, avatar: true, email: true } } },
    });
    if (!internship) { sendApiError(res, 404, 'INTERNSHIP_NOT_FOUND', 'Internship not found'); return; }
    res.json(internship);
  } catch {
    sendApiError(res, 500, 'INTERNSHIP_FETCH_FAILED', 'Failed to fetch internship');
  }
};

export const deleteInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const internship = await prisma.internship.findUnique({ where: { id: String(req.params.id) } });
    if (!internship || (internship.postedById !== req.user!.id && req.user!.role !== 'ADMIN')) {
      sendApiError(res, 403, 'NOT_AUTHORIZED', 'Not authorized'); return;
    }
    await prisma.internship.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Internship deleted' });
  } catch {
    sendApiError(res, 500, 'INTERNSHIP_DELETE_FAILED', 'Failed to delete internship');
  }
};
