import express from 'express';
import {
  registerPatient,
  loginUser,
  forgotPassword,
  resetPassword,
  changePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerPatient);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resetToken', resetPassword);
router.post('/change-password', protect, changePassword);
router.put('/change-password', protect, changePassword);

export default router;
