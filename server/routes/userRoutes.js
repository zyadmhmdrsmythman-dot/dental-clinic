import express from 'express';
import { syncUser } from '../controllers/userController.js';
import { requireClerkSession } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/sync', requireClerkSession, syncUser);

export default router;
