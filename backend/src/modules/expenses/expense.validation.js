import { AppError } from '../../utils/AppError.js';
import { CATEGORIES } from '../categories/category.constants.js';
export function validateExpense(body) {
  const { title, amount, category, date, note = '' } = body || {};
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 80)
    throw new AppError('Title must contain 1–80 characters.');
  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount < 0.01 ||
    amount > 1000000000 ||
    Math.abs(amount * 100 - Math.round(amount * 100)) > 0.00001
  )
    throw new AppError(
      'Enter an amount between 0.01 and 1,000,000,000 with at most two decimal places.',
    );
  if (!CATEGORIES.some((item) => item.id === category))
    throw new AppError('Choose a valid category.');
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw new AppError('Enter a valid date (YYYY-MM-DD).');
  if (typeof note !== 'string' || note.length > 500)
    throw new AppError('Note must be at most 500 characters.');
  return {
    title: title.trim(),
    amount: Math.round(amount * 100) / 100,
    category,
    date,
    note: note.trim(),
  };
}
export function validateMonth(month) {
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    throw new AppError('Month must use YYYY-MM format.');
  return month;
}
