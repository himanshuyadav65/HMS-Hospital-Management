import express from 'express';
import { getPatientProfile, updatePatientProfile, getPatientStats } from '../controllers/patientController.js';
import { protect, patient } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { uploadAvatar } from '../controllers/doctorController.js'; // reusable image uploader

const router = express.Router();

router.use(protect);
router.use(patient);

router.get('/stats', getPatientStats);
router.get('/profile/me', getPatientProfile);
router.put('/profile', updatePatientProfile);
router.post('/upload-avatar', upload.single('avatar'), uploadAvatar);

export default router;
