import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export const toggleSavePost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId, postType } = req.body;
    const existing = await prisma.savedPost.findUnique({
      where: { userId_postId_postType: { userId: req.user!.id, postId, postType } },
    });
    if (existing) {
      await prisma.savedPost.delete({ where: { id: existing.id } });
      res.json({ message: 'Unsaved', saved: false });
    } else {
      await prisma.savedPost.create({ data: { userId: req.user!.id, postId, postType } });
      res.json({ message: 'Saved', saved: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle save' });
  }
};

export const getSavedPosts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postType } = req.query;
    const where: any = { userId: req.user!.id };
    if (postType) where.postType = postType;
    const saved = await prisma.savedPost.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch saved posts' });
  }
};

export const checkSaved = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId, postType } = req.query;
    const saved = await prisma.savedPost.findUnique({
      where: {
        userId_postId_postType: {
          userId: req.user!.id,
          postId: postId as string,
          postType: postType as string,
        },
      },
    });
    res.json({ saved: !!saved });
  } catch (error) {
    res.status(500).json({ message: 'Failed to check save status' });
  }
};
