import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../models/User.js';
import { seedDatabase } from '../utils/seed.js';

let mongod = null;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hms';
    
    try {
      // Attempt connection to standard MongoDB URI with short timeout
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 2500,
      });
      console.log(`MongoDB Connected (Local/Atlas): ${conn.connection.host}`);
    } catch (localError) {
      console.log('------------------------------------------------------------');
      console.log('Local MongoDB database is not running or not installed.');
      console.log('Fallback: Starting In-Memory MongoDB Server for execution...');
      console.log('------------------------------------------------------------');
      
      // Start memory database instance
      mongod = await MongoMemoryServer.create();
      const memoryUri = mongod.getUri();
      
      const conn = await mongoose.connect(memoryUri);
      console.log(`In-Memory MongoDB Server Connected: ${conn.connection.host}`);
      console.log(`Database URI: ${memoryUri}`);
    }

    // Auto-seed if database is empty
    const userCount = await User.countDocuments({});
    if (userCount === 0) {
      console.log('Database empty. Running auto-seeder to populate default accounts...');
      await seedDatabase();
      console.log('------------------------------------------------------------');
      console.log('Auto-seed successful. Default login accounts are active:');
      console.log('Admin: admin@hms.com / password123');
      console.log('Doctor: doctor@hms.com / password123');
      console.log('Patient: patient@hms.com / password123');
      console.log('------------------------------------------------------------');
    }
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
