import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Department from '../models/Department.js';
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';

dotenv.config();

const departmentsData = [
  { name: 'Cardiology', description: 'Deals with disorders of the heart and the cardiovascular system.', iconName: 'Heart' },
  { name: 'Neurology', description: 'Deals with disorders of the nervous system.', iconName: 'Brain' },
  { name: 'Orthopedics', description: 'Deals with conditions involving the musculoskeletal system.', iconName: 'Bone' },
  { name: 'Dermatology', description: 'Deals with conditions related to the skin, hair, and nails.', iconName: 'Sparkles' },
  { name: 'ENT', description: 'Deals with conditions of the ear, nose, and throat.', iconName: 'Ear' },
  { name: 'Pediatrics', description: 'Deals with medical care of infants, children, and adolescents.', iconName: 'Baby' },
  { name: 'Dentistry', description: 'Deals with studies, diagnosis, prevention, and treatment of oral cavity diseases.', iconName: 'Smile' },
  { name: 'Gynecology', description: 'Deals with the health of the female reproductive system.', iconName: 'Activity' },
  { name: 'Ophthalmology', description: 'Deals with the diagnosis and treatment of eye disorders.', iconName: 'Eye' },
  { name: 'General Physician', description: 'Provides primary healthcare and treats common medical conditions.', iconName: 'Activity' },
];

export const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Patient.deleteMany({});
    await Department.deleteMany({});
    await Appointment.deleteMany({});
    await Prescription.deleteMany({});
    await Review.deleteMany({});
    await Notification.deleteMany({});

    console.log('Existing DB collections cleared.');

    // Seed Departments
    const seededDepartments = await Department.insertMany(departmentsData);
    console.log(`${seededDepartments.length} Departments seeded.`);

    // Seed Admin
    const adminUser = await User.create({
      email: 'admin@hms.com',
      password: 'password123', // will be hashed automatically by pre-save middleware
      firstName: 'System',
      lastName: 'Admin',
      phone: '1234567890',
      role: 'Admin',
    });
    console.log('Admin user seeded: admin@hms.com');

    // Seed Doctor 1 (Cardiology)
    const docProfile1 = await Doctor.create({
      firstName: 'Alexander',
      lastName: 'Pierce',
      department: 'Cardiology',
      speciality: 'Interventional Cardiology',
      availableDays: ['Monday', 'Wednesday', 'Friday'],
      availableTimeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00'],
    });
    console.log('Doctor 1 seeded: Dr. Alexander Pierce');

    // Seed Doctor 2 (General Physician)
    const docProfile2 = await Doctor.create({
      firstName: 'Sarah',
      lastName: 'Connor',
      department: 'General Physician',
      speciality: 'Family Health',
      availableDays: ['Tuesday', 'Thursday'],
      availableTimeSlots: ['10:00', '11:00', '12:00', '15:00', '16:00'],
    });
    console.log('Doctor 2 seeded: Dr. Sarah Connor');

    // Seed Patient
    const patientUser = await User.create({
      email: 'patient@hms.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
      phone: '7654321098',
      role: 'Patient',
    });

    const patientProfile = await Patient.create({
      userId: patientUser._id,
      dateOfBirth: new Date('1990-05-15'),
      gender: 'Male',
      bloodGroup: 'O+',
      address: '456 Oak Street, Metropolis, NY 10001',
      medicalHistory: ['Mild asthma diagnosed in childhood', 'Penicillin allergy'],
    });
    console.log('Patient seeded: patient@hms.com');

    // Create a mock completed appointment so patient can leave a review
    const completedAppt = await Appointment.create({
      patientId: patientUser._id,
      doctorId: docProfile1._id,
      department: 'Cardiology',
      date: '2026-07-10',
      time: '10:00',
      reason: 'Routine cardiac health screening consultation.',
      status: 'Completed',
    });

    // Create a review for Doctor 1 by Patient
    const review = await Review.create({
      doctorId: docProfile1._id,
      patientId: patientUser._id,
      rating: 5,
      comment: 'Excellent doctor! Took the time to explain everything and made me feel very comfortable.',
    });

    console.log('Mock appointment, prescription, and review seeded.');

    // Seed a notification for Patient
    await Notification.create({
      recipientId: patientUser._id,
      senderId: docProfile1._id,
      type: 'General',
      message: 'Welcome to HMS! Your health records are now fully accessible here.',
    });

    console.log('Database Seeding Completed successfully!');
    return true;
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    throw error;
  }
};

// Check if run directly from CLI
if (process.argv[1] && (process.argv[1].endsWith('seed.js') || process.argv[1].endsWith('seed'))) {
  const runDirectly = async () => {
    try {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hms');
      console.log('MongoDB Connected for standalone Seeding...');
      await seedDatabase();
      process.exit(0);
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  };
  runDirectly();
}
