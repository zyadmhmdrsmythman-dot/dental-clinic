import express from 'express';
import { getAdminStats } from '../controllers/adminController.js';
import { requireClerkAdmin } from '../middleware/authMiddleware.js';
import {
  deleteRegisteredUser,
  getRegisteredUsers,
  setUserAdmin,
  syncAllClerkUsers,
} from '../controllers/userController.js';

const router = express.Router();

router.get('/verify-clerk', requireClerkAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    isAdmin: true,
    user: {
      id: req.clerkUser.id,
      name: req.clerkUser.fullName || '',
      email: req.clerkUser.primaryEmailAddress?.emailAddress || '',
    },
  });
});
router.get('/stats', requireClerkAdmin, getAdminStats);
router.get('/users', requireClerkAdmin, getRegisteredUsers);
router.post('/users/sync', requireClerkAdmin, syncAllClerkUsers);
router.patch('/users/:clerkUserId/admin', requireClerkAdmin, setUserAdmin);
router.delete('/users/:clerkUserId', requireClerkAdmin, deleteRegisteredUser);

export default router;
