import express from 'express';
const chatRouter = express.Router();
import { getConversationsController, createConversationController } from './controller/chat.controller.js';

chatRouter.get('/conversations', getConversationsController);
chatRouter.post('/conversations', createConversationController);

export default chatRouter;