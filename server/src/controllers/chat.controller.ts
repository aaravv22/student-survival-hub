import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';

export const getConversations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: { some: { userId: req.user!.id } },
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, name: true, avatar: true, isOnline: true, lastSeen: true } },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const formatted = conversations.map(conv => {
      const otherUser = conv.participants.find(p => p.userId !== req.user!.id);
      const unreadCount = 0; // Will be computed separately
      return {
        id: conv.id,
        otherUser: otherUser?.user,
        lastMessage: conv.messages[0] || null,
        lastMessageAt: conv.lastMessageAt,
        unreadCount,
      };
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch conversations' });
  }
};

export const getOrCreateConversation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.body;

    if (userId === req.user!.id) {
      res.status(400).json({ message: 'Cannot create conversation with yourself' });
      return;
    }

    // Find existing conversation
    const existing = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: req.user!.id } } },
          { participants: { some: { userId } } },
        ],
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, name: true, avatar: true, isOnline: true } },
          },
        },
      },
    });

    if (existing) {
      res.json(existing);
      return;
    }

    // Create new conversation
    const conversation = await prisma.conversation.create({
      data: {
        participants: {
          create: [
            { userId: req.user!.id },
            { userId },
          ],
        },
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, name: true, avatar: true, isOnline: true } },
          },
        },
      },
    });

    res.status(201).json(conversation);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create conversation' });
  }
};

export const getMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const conversationId = String(req.params.conversationId);
    const { page = '1', limit = '50' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    // Verify user is participant
    const participant = await prisma.conversationParticipant.findFirst({
      where: { conversationId, userId: req.user!.id },
    });

    if (!participant) {
      res.status(403).json({ message: 'Not a participant' });
      return;
    }

    const messages = await prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        receiverId: req.user!.id,
        isRead: false,
      },
      data: { isRead: true, readAt: new Date() },
    });

    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
};

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const conversationId = String(req.params.conversationId);
    const { content, receiverId } = req.body;

    const message = await prisma.message.create({
      data: {
        content,
        senderId: req.user!.id,
        receiverId,
        conversationId,
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
      },
    });

    // Update conversation
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessage: content, lastMessageAt: new Date() },
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Failed to send message' });
  }
};

export const getUnreadCount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const count = await prisma.message.count({
      where: { receiverId: req.user!.id, isRead: false },
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get unread count' });
  }
};
