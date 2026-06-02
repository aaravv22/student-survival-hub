import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

interface AuthSocket extends Socket {
  userId?: string;
}

const onlineUsers = new Map<string, string>(); // userId -> socketId

export const setupSocketIO = (io: Server) => {
  // Auth middleware
  io.use(async (socket: AuthSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentication required'));

      const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket: AuthSocket) => {
    const userId = socket.userId!;
    console.log(`User connected: ${userId}`);

    // Track online status
    onlineUsers.set(userId, socket.id);
    await prisma.user.update({
      where: { id: userId },
      data: { isOnline: true, lastSeen: new Date() },
    }).catch(() => {});

    // Broadcast online status
    io.emit('user:online', { userId, isOnline: true });

    // Join user's conversation rooms
    const conversations = await prisma.conversationParticipant.findMany({
      where: { userId },
      select: { conversationId: true },
    });
    conversations.forEach(c => socket.join(`conversation:${c.conversationId}`));

    // Handle new message
    socket.on('message:send', async (data: { conversationId: string; content: string; receiverId: string }) => {
      try {
        const message = await prisma.message.create({
          data: {
            content: data.content,
            senderId: userId,
            receiverId: data.receiverId,
            conversationId: data.conversationId,
          },
          include: {
            sender: { select: { id: true, name: true, avatar: true } },
          },
        });

        await prisma.conversation.update({
          where: { id: data.conversationId },
          data: { lastMessage: data.content, lastMessageAt: new Date() },
        });

        // Send to conversation room
        io.to(`conversation:${data.conversationId}`).emit('message:new', message);

        // Notify receiver if online
        const receiverSocketId = onlineUsers.get(data.receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('message:notification', {
            conversationId: data.conversationId,
            message,
          });
        }
      } catch (error) {
        socket.emit('message:error', { message: 'Failed to send message' });
      }
    });

    // Handle typing
    socket.on('typing:start', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('typing:start', { userId });
    });

    socket.on('typing:stop', (data: { conversationId: string }) => {
      socket.to(`conversation:${data.conversationId}`).emit('typing:stop', { userId });
    });

    // Handle read receipts
    socket.on('message:read', async (data: { conversationId: string; messageIds: string[] }) => {
      try {
        await prisma.message.updateMany({
          where: { id: { in: data.messageIds }, receiverId: userId },
          data: { isRead: true, readAt: new Date() },
        });

        socket.to(`conversation:${data.conversationId}`).emit('message:read', {
          conversationId: data.conversationId,
          messageIds: data.messageIds,
          readBy: userId,
        });
      } catch (error) {
        console.error('Read receipt error:', error);
      }
    });

    // Join a conversation room
    socket.on('conversation:join', (conversationId: string) => {
      socket.join(`conversation:${conversationId}`);
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${userId}`);
      onlineUsers.delete(userId);

      await prisma.user.update({
        where: { id: userId },
        data: { isOnline: false, lastSeen: new Date() },
      }).catch(() => {});

      io.emit('user:online', { userId, isOnline: false });
    });
  });
};

export const getOnlineUsers = () => onlineUsers;
