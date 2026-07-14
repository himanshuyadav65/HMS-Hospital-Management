import express from 'express';
import {
  createPrescription,
  getPrescriptions,
  downloadPrescriptionPDF,
} from '../controllers/prescriptionController.js';
import { protect, doctor } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', doctor, createPrescription);
router.get('/', getPrescriptions);
router.get('/:id/pdf', downloadPrescriptionPDF);

export default router;
