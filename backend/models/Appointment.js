import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    department: {
      type: String,
      default: '',
    },
    date: {
      type: String, // format YYYY-MM-DD
      required: [true, 'Appointment date is required'],
    },
    timeSlot: {
      type: String, // format HH:MM
      required: [true, 'Appointment time slot is required'],
    },
    time: {
      type: String,
    },
    reason: {
      type: String,
      required: [true, 'Reason for appointment is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Completed', 'pending', 'approved', 'rejected', 'completed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to synchronize time and timeSlot
appointmentSchema.pre('save', function (next) {
  if (this.timeSlot && !this.time) {
    this.time = this.timeSlot;
  } else if (this.time && !this.timeSlot) {
    this.timeSlot = this.time;
  }
  next();
});

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
