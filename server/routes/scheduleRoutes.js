import express from 'express';
import {
  getSchedule,
  updateDaySchedule,
  addDateOverride,
  deleteDateOverride,
} from '../controllers/scheduleController.js';
import { requireClerkAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public: get working schedule to display clinic hours & days
router.get('/', getSchedule);

// Admin: modify weekly schedule & date overrides
router.put('/:dayOfWeek', requireClerkAdmin, updateDaySchedule);
router.post('/override', requireClerkAdmin, addDateOverride);
router.delete('/override/:date', requireClerkAdmin, deleteDateOverride);

export default router;
