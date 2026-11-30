import { owned } from '../auth/auth.js';
import mongoose from 'mongoose';
const scheduleSchema = new mongoose.Schema({
  cancelledFrom: String,
  title: String,
  amount: Number,
  day: Number,
  start: String,
  duration: Number,
  kind: String,
});
scheduleSchema.plugin(owned);
export const Schedule = mongoose.model('Schedule', scheduleSchema);
const creditSchema = new mongoose.Schema({
  grossAmount: Number,
  deduction: Number,
  title: String,
  amount: Number,
  date: String,
  key: { type: String, unique: true },
});
creditSchema.plugin(owned);
export const Credit = mongoose.model('Credit', creditSchema);
