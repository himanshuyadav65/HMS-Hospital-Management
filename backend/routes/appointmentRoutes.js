import express from 'express';
import {
  bookAppointment,
  cancelAppointment,
  rescheduleAppointment,
  getAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(bookAppointment)
  .get(getAppointments);

router.put('/:id/cancel', cancelAppointment);
router.put('/:id/reschedule', rescheduleAppointment);
router.put('/:id/status', updateAppointmentStatus);

export default router;
