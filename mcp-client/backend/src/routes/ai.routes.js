import { Router } from 'express';
import { requireApiKey } from '../middleware/auth.js';
import { postChat } from '../controllers/ai.controller.js';
const router=Router(); router.post('/chat',requireApiKey,postChat); export default router;
