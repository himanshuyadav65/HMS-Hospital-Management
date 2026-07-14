import express from 'express';
import { submitReview, getDoctorReviews } from '../controllers/reviewController.js';
import { protect, patient } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, patient, submitReview);
router.get('/doctor/:doctorId', getDoctorReviews);

export default router;
