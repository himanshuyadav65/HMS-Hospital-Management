import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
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
    date: {
      type: Date,
      default: Date.now,
    },
    medicines: [
      {
        name: {
          type: String,
          required: [true, 'Medicine name is required'],
        },
        dosage: {
          type: String,
          required: [true, 'Dosage is required'], // e.g. "1-0-1", "After meals"
        },
        duration: {
          type: String,
          required: [true, 'Duration is required'], // e.g. "5 days", "1 month"
        },
        notes: {
          type: String,
          default: '',
        },
      },
    ],
    additionalNotes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Prescription = mongoose.model('Prescription', prescriptionSchema);
export default Prescription;
