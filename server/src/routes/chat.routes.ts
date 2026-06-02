import { Router } from 'express';
import { getConversations, getOrCreateConversation, getMessages, sendMessage, getUnreadCount } from '../controllers/chat.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/conversations', authenticate, getConversations);
router.post('/conversations', authenticate, getOrCreateConversation);
router.get('/conversations/:conversationId/messages', authenticate, getMessages);
router.post('/conversations/:conversationId/messages', authenticate, sendMessage);
router.get('/unread-count', authenticate, getUnreadCount);

export { router as chatRoutes };
