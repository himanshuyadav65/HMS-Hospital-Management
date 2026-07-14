import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import Review from '../models/Review.js';
import Department from '../models/Department.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Add a doctor profile
// @route   POST /api/admin/doctors
// @access  Private/Admin
export const addDoctor = asyncHandler(async (req, res) => {
  const { firstName, lastName, department, speciality, availableDays, availableTimeSlots } = req.body;

  const exists = await Doctor.findOne({ firstName, lastName, department });
  if (exists) {
    res.status(400);
    throw new Error('Doctor record already exists');
  }

  // Create Doctor Profile directly
  const doctor = await Doctor.create({
    firstName,
    lastName,
    department,
    speciality,
    availableDays,
    availableTimeSlots,
  });

  res.status(201).json({
    success: true,
    data: doctor,
  });
});

// @desc    Edit a doctor profile
// @route   PUT /api/admin/doctors/:id
// @access  Private/Admin
export const editDoctor = asyncHandler(async (req, res) => {
  const { firstName, lastName, department, speciality, availableDays, availableTimeSlots } = req.body;

  const doctorProfile = await Doctor.findById(req.params.id);
  if (!doctorProfile) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  // Update Doctor details
  doctorProfile.firstName = firstName || doctorProfile.firstName;
  doctorProfile.lastName = lastName || doctorProfile.lastName;
  doctorProfile.department = department || doctorProfile.department;
  doctorProfile.speciality = speciality || doctorProfile.speciality;
  if (availableDays) doctorProfile.availableDays = availableDays;
  if (availableTimeSlots) doctorProfile.availableTimeSlots = availableTimeSlots;
  await doctorProfile.save();

  res.json({
    success: true,
    data: doctorProfile,
  });
});

// @desc    Delete a doctor profile
// @route   DELETE /api/admin/doctors/:id
// @access  Private/Admin
export const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  // Remove reviews
  await Review.deleteMany({ doctorId: doctor._id });

  // Remove appointments
  await Appointment.deleteMany({ doctorId: doctor._id });

  // Remove doctor profile
  await Doctor.deleteOne({ _id: req.params.id });

  res.json({ success: true, message: 'Doctor deleted successfully' });
});

// @desc    Get all patients listing
// @route   GET /api/admin/patients
// @access  Private/Admin
export const getPatients = asyncHandler(async (req, res) => {
  const patients = await Patient.find({}).populate('userId', 'email firstName lastName phone avatar createdAt');
  res.json({ success: true, data: patients });
});

// @desc    Get dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAnalytics = asyncHandler(async (req, res) => {
  const totalDoctors = await Doctor.countDocuments({});
  const totalPatients = await Patient.countDocuments({});
  const totalAppointments = await Appointment.countDocuments({});

  const todayStr = new Date().toISOString().split('T')[0];
  const todaysAppointments = await Appointment.countDocuments({ date: todayStr });

  // Calculate Revenue (Sum of fees of all Completed appointments)
  // We need to fetch all completed appointments and fetch their doctor's fee to calculate.
  // Or we can pre-store fee in Appointment. Let's resolve it by fetching the appointments, populating the doctor details to get their fee.
  const completedAppointments = await Appointment.find({ status: 'Completed' }).select('doctorId');

  // Fetch all doctor profiles to create a fee map for performance
  const doctors = await Doctor.find({});
  const doctorFeeMap = {};
  doctors.forEach((d) => {
    doctorFeeMap[d._id.toString()] = 0; // No fees, default to 0
  });

  let totalRevenue = 0;
  completedAppointments.forEach((appt) => {
    const fee = doctorFeeMap[appt.doctorId.toString()] || 0;
    totalRevenue += fee;
  });

  // Calculate department distribution (Doctors count per department)
  const departments = await Department.find({});
  const departmentStats = [];

  for (const dept of departments) {
    const docCount = await Doctor.countDocuments({ department: dept.name });
    departmentStats.push({
      name: dept.name,
      count: docCount,
      iconName: dept.iconName,
    });
  }

  // Add monthly appointment trend data for charts (Last 6 months)
  // Let's create dummy/mock structure or compute it based on database records.
  // For simplicity and correctness, let's group actual appointments by month.
  const monthlyStats = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Initialize last 6 months
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthLabel = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substr(-2)}`;
    
    // We can query database for dates starting with YYYY-MM
    const yearStr = d.getFullYear();
    const monthNum = String(d.getMonth() + 1).padStart(2, '0');
    const monthPrefix = `${yearStr}-${monthNum}`;

    const count = await Appointment.countDocuments({ date: new RegExp(`^${monthPrefix}`) });
    
    // Calculate estimated revenue for that month
    const monthAppts = await Appointment.find({ date: new RegExp(`^${monthPrefix}`), status: 'Completed' });
    let rev = 0;
    monthAppts.forEach(appt => {
      rev += doctorFeeMap[appt.doctorId.toString()] || 0;
    });

    monthlyStats.push({
      month: monthLabel,
      appointments: count,
      revenue: rev,
    });
  }

  res.json({
    success: true,
    data: {
      cards: {
        totalDoctors,
        totalPatients,
        totalAppointments,
        todaysAppointments,
        revenue: totalRevenue,
        departmentsCount: departments.length,
      },
      departmentStats,
      monthlyStats,
    },
  });
});

// @desc    Delete a review (moderator command)
// @route   DELETE /api/admin/reviews/:id
// @access  Private/Admin
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(44);
    throw new Error('Review not found');
  }

  const doctorUserId = review.doctorId;
  await Review.deleteOne({ _id: req.params.id });

  // Recalculate doctor average ratings
  const reviews = await Review.find({ doctorId: doctorUserId });
  const docProfile = await Doctor.findOne({ userId: doctorUserId });
  if (docProfile) {
    if (reviews.length > 0) {
      const avg = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
      docProfile.averageRating = Number(avg.toFixed(1));
      docProfile.totalReviews = reviews.length;
    } else {
      docProfile.averageRating = 0;
      docProfile.totalReviews = 0;
    }
    await docProfile.save();
  }

  res.json({ success: true, message: 'Review removed and doctor stats updated' });
});

// @desc    Get all reviews
// @route   GET /api/admin/reviews
// @access  Private/Admin
export const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({})
    .populate('patientId', 'firstName lastName email')
    .populate('doctorId', 'firstName lastName email');
  res.json({ success: true, data: reviews });
});

// @desc    Add a patient
// @route   POST /api/admin/patients
// @access  Private/Admin
export const addPatient = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName, phone, dateOfBirth, gender, bloodGroup, address, medicalHistory } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('User with this email already exists');
  }

  // Create base User
  const user = await User.create({
    email,
    password,
    firstName,
    lastName,
    phone,
    role: 'Patient',
  });

  // Create Patient Profile
  const patient = await Patient.create({
    userId: user._id,
    dateOfBirth,
    gender,
    bloodGroup,
    address,
    medicalHistory: medicalHistory || [],
  });

  res.status(201).json({
    success: true,
    data: {
      userId: user._id,
      patientId: patient._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    },
  });
});

// @desc    Update a patient profile by Admin
// @route   PUT /api/admin/patients/:id
// @access  Private/Admin
export const updatePatient = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, dateOfBirth, gender, bloodGroup, address, medicalHistory } = req.body;

  const patientProfile = await Patient.findById(req.params.id);
  if (!patientProfile) {
    res.status(44);
    throw new Error('Patient profile not found');
  }

  const user = await User.findById(patientProfile.userId);
  if (!user) {
    res.status(44);
    throw new Error('Associated user account not found');
  }

  // Update base User
  user.firstName = firstName || user.firstName;
  user.lastName = lastName || user.lastName;
  user.phone = phone || user.phone;
  await user.save();

  // Update Patient profile
  patientProfile.dateOfBirth = dateOfBirth || patientProfile.dateOfBirth;
  patientProfile.gender = gender || patientProfile.gender;
  patientProfile.bloodGroup = bloodGroup || patientProfile.bloodGroup;
  patientProfile.address = address || patientProfile.address;
  if (medicalHistory) patientProfile.medicalHistory = medicalHistory;
  await patientProfile.save();

  res.json({
    success: true,
    data: {
      patientId: patientProfile._id,
      firstName: user.firstName,
      lastName: user.lastName,
      gender: patientProfile.gender,
      bloodGroup: patientProfile.bloodGroup,
      address: patientProfile.address,
      medicalHistory: patientProfile.medicalHistory,
    },
  });
});

// @desc    Delete a patient
// @route   DELETE /api/admin/patients/:id
// @access  Private/Admin
export const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    res.status(44);
    throw new Error('Patient profile not found');
  }

  // Remove reviews
  await Review.deleteMany({ patientId: patient.userId });

  // Remove appointments
  await Appointment.deleteMany({ patientId: patient.userId });

  // Remove base user
  await User.deleteOne({ _id: patient.userId });

  // Remove patient profile
  await Patient.deleteOne({ _id: req.params.id });

  res.json({ success: true, message: 'Patient deleted successfully' });
});
