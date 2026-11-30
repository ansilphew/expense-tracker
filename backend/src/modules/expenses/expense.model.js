import { owned } from '../auth/auth.js';
import mongoose from 'mongoose';
import { CATEGORIES } from '../categories/category.constants.js';
const expenseSchema = new mongoose.Schema(
  {
    paymentKey: { type: String, unique: true, sparse: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    amount: { type: Number, required: true, min: 0.01, max: 1000000000 },
    category: { type: String, required: true, enum: CATEGORIES.map((item) => item.id) },
    date: { type: String, required: true },
    note: { type: String, trim: true, default: '', maxlength: 500 },
  },
  { timestamps: true, versionKey: false },
);
expenseSchema.plugin(owned);
expenseSchema.index({ date: -1, createdAt: -1 });
export default mongoose.model('Expense', expenseSchema);
