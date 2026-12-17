import express from 'express';
import {
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  getAvailableSlots,
  updateAppointmentStatus,
  deleteAppointment,
} from '../controllers/appointmentController.js';
import { requireClerkAdmin, requireClerkSession } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public endpoints (viewing available slots for booking)
router.get('/available-slots', getAvailableSlots);

// Authenticated Patient Endpoints (requires valid Clerk Google Session)
router.post('/', requireClerkSession, createAppointment);
router.get('/my-appointments', requireClerkSession, getMyAppointments);
router.patch('/:id/status', requireClerkSession, updateAppointmentStatus);

// Admin-only endpoints
router.get('/', requireClerkAdmin, getAllAppointments);
router.delete('/:id', requireClerkAdmin, deleteAppointment);

export default router;
