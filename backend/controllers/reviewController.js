import Review from '../models/Review.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

// @desc    Submit a review for a doctor
// @route   POST /api/reviews
// @access  Private/Patient
export const submitReview = asyncHandler(async (req, res) => {
  const { doctorId, rating, comment } = req.body;
  const patientId = req.user._id;

  // 1. Check if doctor exists
  const doctorProfile = await Doctor.findOne({ userId: doctorId });
  if (!doctorProfile) {
    res.status(44);
    throw new Error('Doctor profile not found');
  }

  // 2. Optional/Best Practice: Verify patient has completed at least one appointment with this doctor
  const completedAppt = await Appointment.findOne({
    patientId,
    doctorId,
    status: 'Completed',
  });

  if (!completedAppt) {
    res.status(400);
    throw new Error('You can only review doctors with whom you have completed appointments.');
  }

  // 3. Check if review already submitted
  const alreadyReviewed = await Review.findOne({ doctorId, patientId });
  if (alreadyReviewed) {
    res.status(400);
    throw new Error('You have already submitted a review for this doctor');
  }

  // 4. Create Review
  const review = await Review.create({
    doctorId,
    patientId,
    rating: Number(rating),
    comment,
  });

  // 5. Recalculate average rating & total reviews count
  const doctorReviews = await Review.find({ doctorId });
  
  const totalReviews = doctorReviews.length;
  const averageRating =
    doctorReviews.reduce((sum, item) => sum + item.rating, 0) / totalReviews;

  doctorProfile.averageRating = Number(averageRating.toFixed(1));
  doctorProfile.totalReviews = totalReviews;
  await doctorProfile.save();

  res.status(201).json({ success: true, data: review });
});

// @desc    Get reviews for a specific doctor
// @route   GET /api/reviews/doctor/:doctorId
// @access  Public
export const getDoctorReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ doctorId: req.params.doctorId })
    .populate('patientId', 'firstName lastName avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: reviews });
});
