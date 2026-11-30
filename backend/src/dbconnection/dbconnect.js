import mongoose from 'mongoose';
import { env } from '../config/env.js';
export async function connectDB() {
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  console.log('MongoDB connected');
}
export const disconnectDB = () => mongoose.disconnect();
