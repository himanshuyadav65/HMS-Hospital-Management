import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get patient profile
// @route   GET /api/patients/profile/me
// @access  Private/Patient
export const getPatientProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id })
    .populate('userId', 'firstName lastName email phone avatar');

  if (!patient) {
    res.status(44);
    throw new Error('Patient profile not found');
  }

  res.json({ success: true, data: patient });
});

// @desc    Update patient profile
// @route   PUT /api/patients/profile
// @access  Private/Patient
export const updatePatientProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) {
    res.status(44);
    throw new Error('Patient profile not found');
  }

  const user = await User.findById(req.user._id);

  // Update base User fields
  user.firstName = req.body.firstName || user.firstName;
  user.lastName = req.body.lastName || user.lastName;
  user.phone = req.body.phone || user.phone;
  await user.save();

  // Update Patient profile fields
  patient.dateOfBirth = req.body.dateOfBirth || patient.dateOfBirth;
  patient.gender = req.body.gender || patient.gender;
  patient.bloodGroup = req.body.bloodGroup || patient.bloodGroup;
  patient.address = req.body.address || patient.address;
  if (req.body.medicalHistory) {
    patient.medicalHistory = req.body.medicalHistory;
  }

  await patient.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      userId: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      medicalHistory: patient.medicalHistory,
      address: patient.address,
    },
  });
});

// @desc    Get patient dashboard stats
// @route   GET /api/patients/stats
// @access  Private/Patient
export const getPatientStats = asyncHandler(async (req, res) => {
  const patientId = req.user._id;

  const appointments = await Appointment.find({ patientId })
    .populate('doctorId', 'firstName lastName department speciality image');

  const totalBookings = appointments.length;
  const completedAppointments = appointments.filter((a) => a.status === 'Completed').length;
  const cancelledAppointments = appointments.filter((a) => a.status === 'Rejected').length;

  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingAppointmentsList = appointments.filter(
    (a) => (a.status === 'Approved' || a.status === 'Pending') && a.date >= todayStr
  );
  const upcomingAppointments = upcomingAppointmentsList.length;

  const sortedUpcoming = [...upcomingAppointmentsList].sort(
    (a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`)
  );
  const nextAppointment = sortedUpcoming[0] || null;

  res.json({
    success: true,
    data: {
      totalBookings,
      upcomingAppointments,
      completedAppointments,
      cancelledAppointments,
      nextAppointment,
      upcomingAppointmentsList: upcomingAppointmentsList.slice(0, 4), // slice first 4 items as needed by dashboard
    },
  });
});
