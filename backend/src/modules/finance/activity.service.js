import Expense from '../expenses/expense.model.js';
import { Credit } from './finance.model.js';
import { CATEGORIES } from '../categories/category.constants.js';
import { validateMonth } from '../expenses/expense.validation.js';
import { date } from './finance.validation.js';
import { AppError } from '../../utils/AppError.js';

export async function getActivity(query) {
  const month = validateMonth(query.month);
  const selectedDate = query.date === undefined ? null : date(query.date);
  if (selectedDate && !selectedDate.startsWith(`${month}-`))
    throw new AppError('Choose a date in the selected month.');
  const type = query.type || 'all';
  if (!['all', 'income', 'expense'].includes(type)) throw new AppError('Invalid transaction type.');
  const pageText = query.page ?? '1';
  if (typeof pageText !== 'string' || !/^[1-9]\d{0,4}$/.test(pageText))
    throw new AppError('Invalid page.');
  const page = Number(pageText), limit = 50, offset = (page - 1) * limit;
  const monthFilter = { date: { $regex: `^${month}-` } };
  const filter = selectedDate ? { date: selectedDate } : monthFilter;
  const groupDays = (Model) => Model.aggregate([
    { $match: monthFilter },
    { $group: { _id: '$date', cents: { $sum: { $round: [{ $multiply: ['$amount', 100] }, 0] } }, count: { $sum: 1 } } },
  ]);
  // Merge the first N rows of each ledger before slicing, so a mixed page is ordered correctly.
  const [expenses, credits, expenseDays, incomeDays] = await Promise.all([
    type === 'income' ? [] : Expense.find(filter).sort({ date: -1, _id: -1 }).limit(offset + limit + 1).lean(),
    type === 'expense' ? [] : Credit.find(filter).sort({ date: -1, _id: -1 }).limit(offset + limit + 1).lean(),
    groupDays(Expense), groupDays(Credit),
  ]);
  const days = {};
  for (const [kind, rows] of [['expense', expenseDays], ['income', incomeDays]]) {
    for (const row of rows) {
      days[row._id] ||= { expense: 0, income: 0, expenseCount: 0, incomeCount: 0 };
      days[row._id][kind] = row.cents / 100;
      days[row._id][`${kind}Count`] = row.count;
    }
  }
  const values = selectedDate ? [days[selectedDate]].filter(Boolean) : Object.values(days);
  const totals = values.reduce((acc, day) => ({
    expense: acc.expense + Math.round(day.expense * 100),
    income: acc.income + Math.round(day.income * 100),
    expenseCount: acc.expenseCount + day.expenseCount,
    incomeCount: acc.incomeCount + day.incomeCount,
  }), { expense: 0, income: 0, expenseCount: 0, incomeCount: 0 });
  totals.expense /= 100; totals.income /= 100;
  const items = [
    ...expenses.map((item) => ({ ...item, type: 'expense', categoryName: CATEGORIES.find(c => c.id === item.category)?.name || item.category })),
    ...credits.map((item) => ({ ...item, type: 'income', categoryName: item.key?.startsWith('schedule-') ? 'Salary' : 'Income' })),
  ].sort((a, b) => b.date.localeCompare(a.date) || String(b._id).localeCompare(String(a._id)));
  return { items: items.slice(offset, offset + limit), hasMore: items.length > offset + limit, page, totals, days };
}
