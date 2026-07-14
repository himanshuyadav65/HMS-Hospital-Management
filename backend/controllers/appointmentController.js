import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import { sendEmail } from '../utils/emailService.js';

// Helper: Get weekday name from YYYY-MM-DD
const getWeekdayName = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', { weekday: 'long' });
};

// @desc    Book an appointment
// @route   POST /api/appointments
// @access  Private/Patient
export const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, department, date, time, reason } = req.body;
  const patientId = req.user._id;

  // 1. Check doctor profile
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    res.status(44);
    throw new Error('Doctor profile not found');
  }

  // 2. Validate weekday availability
  const appointmentDay = getWeekdayName(date); // e.g. "Monday"
  if (!doctor.availableDays.includes(appointmentDay)) {
    res.status(400);
    throw new Error(`Doctor is not available on ${appointmentDay}s`);
  }

  // 3. Validate timeslot availability
  if (!doctor.availableTimeSlots.includes(time)) {
    res.status(400);
    throw new Error(`Time slot ${time} is not available for this doctor`);
  }

  // 4. Prevent double booking: Doctor cannot have another Approved or Pending appointment at same date/time
  const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    time,
    status: { $in: ['Pending', 'Approved'] },
  });

  if (existingAppointment) {
    res.status(400);
    throw new Error('This time slot has already been booked with this doctor');
  }

  // 5. Create Appointment
  const appointment = await Appointment.create({
    patientId,
    doctorId,
    department,
    date,
    time,
    reason,
    status: 'Pending',
  });

  // 6. Create Notifications
  const patientName = `${req.user.firstName} ${req.user.lastName}`;
  const doctorName = `Dr. ${doctor.userId.firstName} ${doctor.userId.lastName}`;

  await Notification.create({
    recipientId: doctorId,
    senderId: patientId,
    type: 'AppointmentBooked',
    message: `New appointment request received from ${patientName} on ${date} at ${time}.`,
  });

  await Notification.create({
    recipientId: patientId,
    senderId: doctorId,
    type: 'AppointmentBooked',
    message: `Your appointment request with ${doctorName} has been booked and is pending approval.`,
  });

  // 7. Send Email confirmation (SMTP or mock)
  const emailText = `Hello ${patientName},\n\nYour appointment with ${doctorName} for ${department} department on ${date} at ${time} has been successfully requested. The status is currently Pending.\n\nThank you for choosing HMS.`;
  await sendEmail({
    to: req.user.email,
    subject: 'Appointment Booked (Pending Confirmation)',
    text: emailText,
  });

  res.status(201).json({ success: true, data: appointment });
});

// @desc    Cancel an appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (Patient / Doctor / Admin)
export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    res.status(44);
    throw new Error('Appointment not found');
  }

  // Authorize: Patient can only cancel their own, Doctor their own, Admin any.
  if (
    req.user.role === 'Patient' &&
    appointment.patientId.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to cancel this appointment');
  }
  if (
    req.user.role === 'Doctor' &&
    appointment.doctorId.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to cancel this appointment');
  }

  appointment.status = 'Rejected';
  await appointment.save();

  // Create notifications
  const notifierId = req.user._id;
  const otherPartyId =
    req.user.role === 'Patient' ? appointment.doctorId : appointment.patientId;

  const user = await User.findById(notifierId);
  const cancelerName =
    req.user.role === 'Doctor'
      ? `Dr. ${user.firstName} ${user.lastName}`
      : `${user.firstName} ${user.lastName}`;

  await Notification.create({
    recipientId: otherPartyId,
    senderId: notifierId,
    type: 'AppointmentCancelled',
    message: `Appointment scheduled for ${appointment.date} at ${appointment.time} has been cancelled by ${cancelerName}.`,
  });

  // Send Email Alert
  const otherUser = await User.findById(otherPartyId);
  if (otherUser) {
    await sendEmail({
      to: otherUser.email,
      subject: 'Appointment Cancelled',
      text: `The appointment scheduled for ${appointment.date} at ${appointment.time} has been cancelled by ${cancelerName}.`,
    });
  }

  res.json({ success: true, message: 'Appointment cancelled successfully', data: appointment });
});

// @desc    Reschedule an appointment
// @route   PUT /api/appointments/:id/reschedule
// @access  Private (Patient only or Doctor/Admin)
export const rescheduleAppointment = asyncHandler(async (req, res) => {
  const { date, time } = req.body;
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    res.status(44);
    throw new Error('Appointment not found');
  }

  // Validate patient authorization
  if (
    req.user.role === 'Patient' &&
    appointment.patientId.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to reschedule this appointment');
  }

  // Validate doctor schedule weekday & timeslots
  const doctor = await Doctor.findOne({ userId: appointment.doctorId });
  const appointmentDay = getWeekdayName(date);
  if (doctor) {
    if (!doctor.availableDays.includes(appointmentDay)) {
      res.status(400);
      throw new Error(`Doctor is not available on ${appointmentDay}s`);
    }
    if (!doctor.availableTimeSlots.includes(time)) {
      res.status(400);
      throw new Error(`Time slot ${time} is not available for this doctor`);
    }
  }

  // Prevent double booking
  const existingAppointment = await Appointment.findOne({
    _id: { $ne: appointment._id },
    doctorId: appointment.doctorId,
    date,
    time,
    status: { $in: ['Pending', 'Approved'] },
  });

  if (existingAppointment) {
    res.status(400);
    throw new Error('This time slot is already booked with this doctor');
  }

  const oldDate = appointment.date;
  const oldTime = appointment.time;

  appointment.date = date;
  appointment.time = time;
  appointment.status = 'Pending'; // needs re-approval by Doctor
  await appointment.save();

  // Create notifications
  const reschedulerName =
    req.user.role === 'Doctor'
      ? `Dr. ${req.user.firstName} ${req.user.lastName}`
      : `${req.user.firstName} ${req.user.lastName}`;
  const otherPartyId =
    req.user.role === 'Patient' ? appointment.doctorId : appointment.patientId;

  await Notification.create({
    recipientId: otherPartyId,
    senderId: req.user._id,
    type: 'AppointmentBooked',
    message: `Appointment rescheduled by ${reschedulerName} from [${oldDate} at ${oldTime}] to [${date} at ${time}].`,
  });

  res.json({ success: true, message: 'Appointment rescheduled successfully', data: appointment });
});

// @desc    Get user appointments (handles Patient / Doctor / Admin query)
// @route   GET /api/appointments
// @access  Private
export const getAppointments = asyncHandler(async (req, res) => {
  let query = {};

  if (req.user.role === 'Patient') {
    query.patientId = req.user._id;
  } else if (req.user.role === 'Doctor') {
    query.doctorId = req.user._id;
  }

  const appointments = await Appointment.find(query)
    .populate('patientId', 'firstName lastName email phone avatar')
    .populate('doctorId', 'firstName lastName department speciality')
    .sort({ date: -1, time: -1 });

  res.json({ success: true, data: appointments });
});

// @desc    Update appointment status (Accept, Reject, Complete)
// @route   PUT /api/appointments/:id/status
// @access  Private (Doctor / Admin)
export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'Confirmed', 'Completed', 'Cancelled' (if rejected)
  const appointment = await Appointment.findById(req.params.id)
    .populate('patientId', 'firstName lastName email')
    .populate('doctorId', 'firstName lastName department speciality');

  if (!appointment) {
    res.status(44);
    throw new Error('Appointment not found');
  }

  // Doctor authorization
  if (
    req.user.role === 'Doctor' &&
    appointment.doctorId._id.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to update status of this appointment');
  }

  appointment.status = status;
  await appointment.save();

  // Create notifications
  let type = 'General';
  let emailSubject = '';
  let emailText = '';

  const docName = `Dr. ${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`;
  const patName = `${appointment.patientId.firstName} ${appointment.patientId.lastName}`;

  if (status === 'Approved') {
    type = 'AppointmentConfirmed';
    emailSubject = 'Appointment Approved';
    emailText = `Hello ${patName},\n\nYour appointment with ${docName} has been approved for ${appointment.date} at ${appointment.time}.\n\nThank you.`;
  } else if (status === 'Rejected') {
    type = 'AppointmentCancelled';
    emailSubject = 'Appointment Rejected';
    emailText = `Hello ${patName},\n\nWe regret to inform you that your appointment request with ${docName} on ${appointment.date} at ${appointment.time} has been rejected.\n\nThank you.`;
  }

  if (emailSubject) {
    await Notification.create({
      recipientId: appointment.patientId._id,
      senderId: appointment.doctorId._id,
      type,
      message: `Your appointment with ${docName} on ${appointment.date} at ${appointment.time} is now ${status}.`,
    });

    await sendEmail({
      to: appointment.patientId.email,
      subject: emailSubject,
      text: emailText,
    });
  }

  res.json({ success: true, message: `Appointment status updated to ${status}`, data: appointment });
});
