import Expense from './expense.model.js';
import { AppError } from '../../utils/AppError.js';
import { CATEGORIES } from '../categories/category.constants.js';
import { validateMonth } from './expense.validation.js';
export async function listExpenses(query) {
  const filter = {};
  if (query.month) filter.date = { $regex: `^${validateMonth(query.month)}-` };
  if (query.category) {
    if (!CATEGORIES.some((c) => c.id === query.category)) throw new AppError('Invalid category.');
    filter.category = query.category;
  }
  return Expense.find(filter).sort({ date: -1, createdAt: -1 }).limit(1000).lean();
}
export async function getSummary(month) {
  validateMonth(month);
  const groups = await Expense.aggregate([
    { $match: { date: { $regex: `^${month}-` } } },
    {
      $group: {
        _id: '$category',
        cents: { $sum: { $round: [{ $multiply: ['$amount', 100] }, 0] } },
        count: { $sum: 1 },
      },
    },
  ]);
  return {
    month,
    total: groups.reduce((sum, row) => sum + row.cents, 0) / 100,
    count: groups.reduce((sum, row) => sum + row.count, 0),
    categories: CATEGORIES.map((category) => ({
      ...category,
      total: (groups.find((row) => row._id === category.id)?.cents || 0) / 100,
    })),
  };
}
export const createExpense = (data) => Expense.create(data);
export async function updateExpense(id, data) {
  const existing = await Expense.findById(id);
  if (existing?.paymentKey)
    throw new AppError(
      'Scheduled payments cannot be edited. Delete the payment to reverse it, then confirm it again.',
    );
  const expense = await Expense.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!expense) throw new AppError('Expense not found.', 404);
  return expense;
}
export async function deleteExpense(id) {
  const expense = await Expense.findByIdAndDelete(id);
  if (!expense) throw new AppError('Expense not found.', 404);
}
