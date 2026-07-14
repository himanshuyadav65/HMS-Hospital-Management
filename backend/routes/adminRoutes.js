import express from 'express';
import {
  addDoctor,
  editDoctor,
  deleteDoctor,
  getPatients,
  getAnalytics,
  getAllReviews,
  deleteReview,
  addPatient,
  updatePatient,
  deletePatient,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection to all admin endpoints
router.use(protect);
router.use(admin);

router.route('/doctors')
  .post(addDoctor);

router.route('/doctors/:id')
  .put(editDoctor)
  .delete(deleteDoctor);

router.route('/patients')
  .get(getPatients)
  .post(addPatient);

router.route('/patients/:id')
  .put(updatePatient)
  .delete(deletePatient);

router.get('/analytics', getAnalytics);

router.route('/reviews')
  .get(getAllReviews);

router.route('/reviews/:id')
  .delete(deleteReview);

export default router;
