import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Notification from '../models/Notification.js';
import { buildPrescriptionPDF } from '../utils/pdfGenerator.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Create a new prescription
// @route   POST /api/prescriptions
// @access  Private/Doctor
export const createPrescription = asyncHandler(async (req, res) => {
  const { appointmentId, patientId, medicines, additionalNotes } = req.body;
  const doctorId = req.user._id;

  // Verify appointment exists and belongs to doctor
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    res.status(44);
    throw new Error('Appointment not found');
  }

  if (appointment.doctorId.toString() !== doctorId.toString()) {
    res.status(403);
    throw new Error('Not authorized to add prescription for this appointment');
  }

  // Create prescription
  const prescription = await Prescription.create({
    appointmentId,
    patientId,
    doctorId,
    medicines,
    additionalNotes,
  });

  // Mark appointment as Completed
  appointment.status = 'Completed';
  await appointment.save();

  // Create notifications
  const docUser = await User.findById(doctorId);
  const docName = `Dr. ${docUser.firstName} ${docUser.lastName}`;

  await Notification.create({
    recipientId: patientId,
    senderId: doctorId,
    type: 'PrescriptionAdded',
    message: `${docName} has added a prescription for your appointment on ${appointment.date}.`,
  });

  res.status(201).json({ success: true, data: prescription });
});

// @desc    Get prescriptions (handles patient & doctor listing partition)
// @route   GET /api/prescriptions
// @access  Private
export const getPrescriptions = asyncHandler(async (req, res) => {
  let query = {};

  if (req.user.role === 'Patient') {
    query.patientId = req.user._id;
  } else if (req.user.role === 'Doctor') {
    query.doctorId = req.user._id;
  }

  const prescriptions = await Prescription.find(query)
    .populate('patientId', 'firstName lastName email')
    .populate('doctorId', 'firstName lastName email')
    .populate('appointmentId', 'date time department')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: prescriptions });
});

// @desc    Download prescription PDF
// @route   GET /api/prescriptions/:id/pdf
// @access  Private
export const downloadPrescriptionPDF = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id);

  if (!prescription) {
    res.status(44);
    throw new Error('Prescription not found');
  }

  // Authorize: check if patient or doctor matches
  const userIdStr = req.user._id.toString();
  if (
    prescription.patientId.toString() !== userIdStr &&
    prescription.doctorId.toString() !== userIdStr &&
    req.user.role !== 'Admin'
  ) {
    res.status(403);
    throw new Error('Not authorized to access this prescription');
  }

  // Fetch full details of patient, doctor, and doctor profile
  const patient = await User.findById(prescription.patientId);
  const doctor = await User.findById(prescription.doctorId);
  const doctorProfile = await Doctor.findOne({ userId: prescription.doctorId });

  if (!patient || !doctor) {
    res.status(404);
    throw new Error('Associated patient or doctor accounts not found');
  }

  // Set HTTP response headers for PDF download
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=Prescription-${prescription._id}.pdf`
  );

  // Stream PDF building directly to the client response stream
  buildPrescriptionPDF(res, prescription, patient, doctor, doctorProfile);
});
