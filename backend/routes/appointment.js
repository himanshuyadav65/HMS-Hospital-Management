import express from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/authMiddleware.js';
import { sendEmail } from '../utils/emailService.js';

const router = express.Router();

router.use(protect);

// Helper: Get weekday name from YYYY-MM-DD
const getWeekdayName = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleString('en-US', { weekday: 'long' });
};

// GET /api/appointments/booked-slots
router.get('/booked-slots', async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({ success: false, message: 'Doctor ID and date are required' });
    }

    const bookedAppointments = await Appointment.find({
      doctorId,
      date,
      status: { $in: ['Pending', 'Approved', 'pending', 'approved'] },
    });

    const bookedSlots = bookedAppointments.map((appt) => appt.timeSlot || appt.time);
    res.json({ success: true, bookedSlots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/appointments
router.post('/', async (req, res) => {
  const { doctorId, date, timeSlot, reason } = req.body;
  const patientId = req.user._id;

  if (!doctorId || !date || !timeSlot || !reason) {
    return res.status(400).json({ success: false, message: 'date, timeSlot, and reason are required' });
  }

  try {
    // 1. Get Doctor profile
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    // 2. Validate day of week matches doctor's availableDays array
    const dayName = getWeekdayName(date);
    if (!doctor.availableDays.includes(dayName)) {
      return res.status(400).json({ message: 'Doctor not available on selected day' });
    }

    // 3. Prevent double booking conflict: Check if appointment exists with same {doctorId, date, timeSlot}
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $in: ['Pending', 'Approved', 'pending', 'approved'] },
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'This slot is already booked' });
    }

    // 4. Create Appointment
    const appointment = await Appointment.create({
      patientId,
      doctorId,
      department: doctor.department || '',
      date,
      timeSlot,
      reason,
      status: 'pending',
    });

    // 5. Create notifications
    try {
      const patientName = `${req.user.firstName} ${req.user.lastName}`;
      const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;

      await Notification.create({
        recipientId: doctorId,
        senderId: patientId,
        type: 'AppointmentBooked',
        message: `New appointment request received from ${patientName} on ${date} at ${timeSlot}.`,
      });

      await Notification.create({
        recipientId: patientId,
        senderId: doctorId,
        type: 'AppointmentBooked',
        message: `Your appointment request with ${doctorName} has been booked and is pending approval.`,
      });

      // Send Email confirmation
      const emailText = `Hello ${patientName},\n\nYour appointment with ${doctorName} on ${date} at ${timeSlot} has been successfully requested. The status is currently pending.\n\nThank you for choosing HMS.`;
      await sendEmail({
        to: req.user.email,
        subject: 'Appointment Booked (Pending Confirmation)',
        text: emailText,
      }).catch(err => console.error('Email failed to send:', err.message));
    } catch (notifErr) {
      console.error('Failed to send notification or email:', notifErr.message);
    }

    return res.status(201).json({ message: 'Appointment booked successfully', data: appointment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/appointments (User appointments list)
router.get('/', async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Patient') {
      query.patientId = req.user._id;
    } else if (req.user.role === 'Doctor') {
      query.doctorId = req.user._id;
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'firstName lastName email phone avatar')
      .populate('doctorId', 'firstName lastName department speciality image')
      .sort({ date: -1, timeSlot: -1 });

    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/appointments/:id/cancel
router.put('/:id/cancel', async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = 'Rejected';
    await appointment.save();

    res.json({ success: true, message: 'Appointment cancelled successfully', data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/appointments/:id/reschedule
router.put('/:id/reschedule', async (req, res) => {
  try {
    const { date, time } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.date = date;
    if (time) {
      appointment.timeSlot = time;
    }
    appointment.status = 'pending';
    await appointment.save();

    res.json({ success: true, message: 'Appointment rescheduled successfully', data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/appointments/:id/status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = status;
    await appointment.save();

    res.json({ success: true, message: `Appointment status updated to ${status}`, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
