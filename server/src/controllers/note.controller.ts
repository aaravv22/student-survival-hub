import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendApiError, toApiError } from '../lib/api-error';
import { createNoteSchema } from '../validation';

export const createNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, subject, semester, fileUrl, fileName, fileSize } = createNoteSchema.parse(req.body);

    const note = await prisma.note.create({
      data: {
        title,
        description,
        subject,
        semester: semester ?? null,
        fileUrl,
        fileName,
        fileSize: fileSize ?? null,
        uploaderId: req.user!.id,
      },
      include: {
        uploader: {
          select: { id: true, name: true, avatar: true, college: true },
        },
      },
    });

    res.status(201).json(note);
  } catch (error) {
    const apiError = toApiError(error, 'Failed to create note');
    sendApiError(res, apiError.statusCode, apiError.code, apiError.message, apiError.details);
  }
};

export const getNotes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = '1', limit = '12', subject, semester, search, sort = 'newest' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (subject) where.subject = { contains: subject as string, mode: 'insensitive' };
    if (semester) where.semester = parseInt(semester as string);
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
        { subject: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'downloads') orderBy = { downloads: 'desc' };
    if (sort === 'oldest') orderBy = { createdAt: 'asc' };

    const [notes, total] = await Promise.all([
      prisma.note.findMany({
        where,
        include: {
          uploader: { select: { id: true, name: true, avatar: true } },
        },
        orderBy,
        skip,
        take: limitNum,
      }),
      prisma.note.count({ where }),
    ]);

    res.json({
      notes,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch {
    sendApiError(res, 500, 'NOTE_FETCH_FAILED', 'Failed to fetch notes');
  }
};

export const getNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const note = await prisma.note.findUnique({
      where: { id: String(req.params.id) },
      include: {
        uploader: { select: { id: true, name: true, avatar: true, college: true } },
      },
    });
    if (!note) { sendApiError(res, 404, 'NOTE_NOT_FOUND', 'Note not found'); return; }
    res.json(note);
  } catch {
    sendApiError(res, 500, 'NOTE_FETCH_FAILED', 'Failed to fetch note');
  }
};

export const downloadNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const note = await prisma.note.update({
      where: { id: String(req.params.id) },
      data: { downloads: { increment: 1 } },
    });
    res.json({ fileUrl: note.fileUrl, downloads: note.downloads });
  } catch {
    sendApiError(res, 500, 'NOTE_DOWNLOAD_FAILED', 'Failed to process download');
  }
};

export const deleteNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const note = await prisma.note.findUnique({ where: { id: String(req.params.id) } });
    if (!note || (note.uploaderId !== req.user!.id && req.user!.role !== 'ADMIN')) {
      sendApiError(res, 403, 'NOT_AUTHORIZED', 'Not authorized'); return;
    }
    await prisma.note.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Note deleted' });
  } catch {
    sendApiError(res, 500, 'NOTE_DELETE_FAILED', 'Failed to delete note');
  }
};

export const getSubjects = async (_req: Request, res: Response): Promise<void> => {
  try {
    const subjects = await prisma.note.findMany({
      select: { subject: true },
      distinct: ['subject'],
      orderBy: { subject: 'asc' },
    });
    res.json(subjects.map(s => s.subject));
  } catch {
    sendApiError(res, 500, 'SUBJECT_FETCH_FAILED', 'Failed to fetch subjects');
  }
};
