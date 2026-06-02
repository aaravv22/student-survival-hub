import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export const createNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, subject, semester, fileUrl, fileName, fileSize } = req.body;

    const note = await prisma.note.create({
      data: {
        title,
        description,
        subject,
        semester: semester ? parseInt(semester) : null,
        fileUrl,
        fileName,
        fileSize: fileSize ? parseInt(fileSize) : null,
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
    console.error('Create note error:', error);
    res.status(500).json({ message: 'Failed to create note' });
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
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch notes' });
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
    if (!note) { res.status(404).json({ message: 'Note not found' }); return; }
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch note' });
  }
};

export const downloadNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const note = await prisma.note.update({
      where: { id: String(req.params.id) },
      data: { downloads: { increment: 1 } },
    });
    res.json({ fileUrl: note.fileUrl, downloads: note.downloads });
  } catch (error) {
    res.status(500).json({ message: 'Failed to process download' });
  }
};

export const deleteNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const note = await prisma.note.findUnique({ where: { id: String(req.params.id) } });
    if (!note || (note.uploaderId !== req.user!.id && req.user!.role !== 'ADMIN')) {
      res.status(403).json({ message: 'Not authorized' }); return;
    }
    await prisma.note.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete note' });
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
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch subjects' });
  }
};
