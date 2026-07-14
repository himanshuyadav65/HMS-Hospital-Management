import express from 'express';
import {
  getDoctors,
  getDoctorById,
  getDoctorProfile,
  updateDoctorProfile,
  uploadAvatar,
  getDoctorDashboard,
  getPatientHistory,
} from '../controllers/doctorController.js';
import { protect, doctor } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public routes for listing doctors and getting details
router.get('/', getDoctors);
router.get('/:id', getDoctorById);

// Doctor-only routes
router.use(protect);
router.use(doctor);

router.get('/profile/me', getDoctorProfile);
router.put('/profile', updateDoctorProfile);
router.post('/upload-avatar', upload.single('avatar'), uploadAvatar);
router.get('/dashboard', getDoctorDashboard);
router.get('/patients/:patientId', getPatientHistory);

export default router;
