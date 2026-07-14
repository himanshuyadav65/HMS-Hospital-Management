import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Review from '../models/Review.js';
import Patient from '../models/Patient.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Get all doctors (with search & filters)
// @route   GET /api/doctors
// @access  Public
export const getDoctors = asyncHandler(async (req, res) => {
  const { name, department, availability } = req.query;

  // Build Doctor filter
  let doctorQuery = {};
  if (name) {
    doctorQuery.$or = [
      { firstName: { $regex: name, $options: 'i' } },
      { lastName: { $regex: name, $options: 'i' } },
    ];
  }

  if (department && department !== 'All') {
    doctorQuery.department = department;
  }

  if (availability) {
    doctorQuery.availableDays = { $in: [availability] };
  }

  const doctors = await Doctor.find(doctorQuery);

  const formattedDoctors = doctors.map((doc) => {
    const docObj = doc.toObject ? doc.toObject() : doc;
    return {
      ...docObj,
      name: doc.firstName && doc.lastName ? `${doc.firstName} ${doc.lastName}` : (doc.name || null),
      department: doc.department || null,
      specialization: doc.speciality || doc.specialization || null,
      image: doc.image || null,
      userId: doc.userId || {
        _id: doc._id,
        firstName: doc.firstName || '',
        lastName: doc.lastName || '',
      }
    };
  });

  res.json({ success: true, data: formattedDoctors });
});

// @desc    Get a single doctor details
// @route   GET /api/doctors/:id
// @access  Public
export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);

  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }

  // Fetch doctor's reviews
  const reviews = await Review.find({ doctorId: doctor._id })
    .populate('patientId', 'firstName lastName');

  const formattedDoctor = {
    ...doctor.toObject(),
    name: doctor.firstName && doctor.lastName ? `${doctor.firstName} ${doctor.lastName}` : (doctor.name || null),
    department: doctor.department || null,
    specialization: doctor.speciality || doctor.specialization || null,
    image: doctor.image || null,
    userId: doctor.userId || {
      _id: doctor._id,
      firstName: doctor.firstName || '',
      lastName: doctor.lastName || '',
    }
  };

  res.json({ success: true, data: formattedDoctor, reviews });
});

// @desc    Get current doctor's own profile details
// @route   GET /api/doctors/profile/me
// @access  Private/Doctor
export const getDoctorProfile = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id })
    .populate('userId', 'firstName lastName email');

  if (!doctor) {
    res.status(44);
    throw new Error('Doctor profile not found');
  }

  res.json({ success: true, data: doctor });
});

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
// @access  Private/Doctor
export const updateDoctorProfile = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) {
    res.status(44);
    throw new Error('Doctor profile not found');
  }

  const user = await User.findById(req.user._id);

  // Update User fields
  user.firstName = req.body.firstName || user.firstName;
  user.lastName = req.body.lastName || user.lastName;
  await user.save();

  // Update Doctor fields
  doctor.department = req.body.department || doctor.department;
  if (req.body.availableDays) doctor.availableDays = req.body.availableDays;
  if (req.body.availableTimeSlots) doctor.availableTimeSlots = req.body.availableTimeSlots;

  await doctor.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      userId: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      department: doctor.department,
      availableDays: doctor.availableDays,
      availableTimeSlots: doctor.availableTimeSlots,
    },
  });
});

// @desc    Upload profile image
// @route   POST /api/doctors/upload-avatar
// @access  Private/Doctor (also Admin / Patient can upload, let's make it a general upload route or doctor specific)
export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a file');
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(44);
    throw new Error('User not found');
  }

  // Store relative file path e.g. /uploads/image-1234.jpg
  const relativePath = `/uploads/${req.file.filename}`;
  user.avatar = relativePath;
  await user.save();

  res.json({
    success: true,
    message: 'Avatar uploaded successfully',
    filePath: relativePath,
  });
});

// @desc    Get doctor dashboard analytics & appointments
// @route   GET /api/doctors/dashboard
// @access  Private/Doctor
export const getDoctorDashboard = asyncHandler(async (req, res) => {
  const doctorId = req.user._id;

  const totalAppointments = await Appointment.countDocuments({ doctorId });
  const pendingAppointments = await Appointment.countDocuments({ doctorId, status: 'Pending' });
  const completedAppointmentsCount = await Appointment.countDocuments({ doctorId, status: 'Completed' });

  // Get today's appointments
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = await Appointment.find({ doctorId, date: todayStr })
    .populate('patientId', 'firstName lastName email phone avatar');

  // Compute earnings
  const earnings = 0;

  res.json({
    success: true,
    data: {
      cards: {
        todaysPatients: todayAppointments.length,
        pendingAppointments,
        completedAppointments: completedAppointmentsCount,
        earnings,
        totalAppointments,
      },
      todayAppointments,
    },
  });
});

// @desc    Get patient history (medical history list) for doctor
// @route   GET /api/doctors/patients/:patientId
// @access  Private/Doctor
export const getPatientHistory = asyncHandler(async (req, res) => {
  const patientUser = await User.findById(req.params.patientId);
  const patientProfile = await Patient.findOne({ userId: req.params.patientId });

  if (!patientProfile) {
    res.status(44);
    throw new Error('Patient profile not found');
  }

  // Get previous appointments of this patient with this doctor
  const appointments = await Appointment.find({
    patientId: req.params.patientId,
    doctorId: req.user._id,
    status: 'Completed',
  }).sort({ date: -1 });

  res.json({
    success: true,
    patient: {
      firstName: patientUser.firstName,
      lastName: patientUser.lastName,
      email: patientUser.email,
      phone: patientUser.phone,
      avatar: patientUser.avatar,
      gender: patientProfile.gender,
      bloodGroup: patientProfile.bloodGroup,
      dateOfBirth: patientProfile.dateOfBirth,
      medicalHistory: patientProfile.medicalHistory,
    },
    appointments,
  });
});
