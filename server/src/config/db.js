import mongoose from 'mongoose';
import { env, isMongoConfigured } from './env.js';

export async function connectDB() {
  if (!isMongoConfigured()) {
    throw new Error(
      'MONGODB_URI is not configured. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000
  });

  console.log(`[DB] Connected to MongoDB Atlas (${mongoose.connection.name})`);
  return mongoose.connection;
}
