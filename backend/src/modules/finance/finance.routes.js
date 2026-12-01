import { Savings, savedCents, publicGoals } from '../goals/goals.model.js';
import { getActivity } from './activity.service.js';
import { Router } from 'express';
import mongoose from 'mongoose';
import { CATEGORIES } from '../categories/category.constants.js';
import Expense from '../expenses/expense.model.js';
import { validateMonth } from '../expenses/expense.validation.js';
import { AppError } from '../../utils/AppError.js';
import { Schedule, Credit } from './finance.model.js';
const router = Router();
router.param('id', (req, res, next, id) =>
  next(mongoose.isValidObjectId(id) ? undefined : new AppError('Invalid record ID.')),
);
import { cents, amount, title, date, dueDate, salaryPayment } from './finance.validation.js';
export { dueDate } from './finance.validation.js';
router.post('/credits', async (req, res) => {
  await Credit.init();
  const body = req.body || {};
  if (typeof body.key !== 'string' || !/^[a-zA-Z0-9-]{8,100}$/.test(body.key))
    throw new AppError('Invalid request key.');
  const data = {
    title: title(body.title),
    amount: amount(body.amount),
    date: date(body.date),
    key: `${req.userId}-${body.key}`,
  };
  try {
    res.status(201).json({
      data: await Credit.findOneAndUpdate(
        { key: `${req.userId}-${body.key}` },
        { $setOnInsert: data },
        { upsert: true, new: true },
      ),
    });
  } catch (e) {
    if (e.code !== 11000) throw e;
    res.json({ data: await Credit.findOne({ key: `${req.userId}-${body.key}` }) });
  }
});
router.post('/schedules', async (req, res) => {
  const b = req.body || {};
  validateMonth(b.start);
  if (
    !['bill', 'emi', 'salary'].includes(b.kind) ||
    !Number.isInteger(b.day) ||
    b.day < 1 ||
    b.day > 31 ||
    !Number.isInteger(b.duration) ||
    b.duration < 0 ||
    b.duration > 600 ||
    (b.kind === 'emi' && b.duration === 0)
  )
    throw new AppError('Choose a valid day and duration (EMIs require 1–600 months).');
  res.status(201).json({
    data: await Schedule.create({
      title: title(b.title),
      amount: amount(b.amount),
      day: b.day,
      start: b.start,
      duration: b.duration,
      kind: b.kind,
    }),
  });
});
router.post('/schedules/:id/confirm', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid schedule.');
  const s = await Schedule.findById(req.params.id);
  if (!s) throw new AppError('Schedule not found.', 404);
  const body = req.body || {};
  const month = validateMonth(body.month),
    due = dueDate(s, month),
    today = date(body.today);
  if (!due || due > today) throw new AppError('This payment is not due yet.');
  const key = `schedule-${s.id}-${month}`;
  const Model = s.kind === 'salary' ? Credit : Expense;
  await Model.init();
  const filter = s.kind === 'salary' ? { key } : { paymentKey: key };
  const data =
    s.kind === 'salary'
      ? { title: s.title, ...salaryPayment(s.amount, body.deduction), date: today, key }
      : {
          title: s.title,
          amount: s.amount,
          date: today,
          category: 'bills',
          note: `Scheduled ${month}`,
          paymentKey: key,
        };
  try {
    res.json({
      data: await Model.findOneAndUpdate(
        filter,
        { $setOnInsert: data },
        { upsert: true, new: true },
      ),
    });
  } catch (e) {
    if (e.code !== 11000) throw e;
    res.json({ data: await Model.findOne(filter) });
  }
});
router.get('/transactions', async (req, res) => {
  res.json({ data: await getActivity(req.query) });
});
router.get('/', async (req, res) => {
  const month = validateMonth(req.query.month);
  const [expenses, credits, schedules, savings] = await Promise.all([
    Expense.find().lean(),
    Credit.find().lean(),
    Schedule.find().lean(),
    Savings.findOne().lean(),
  ]);
  const monthlyExpenses = expenses.filter((e) => e.date.startsWith(month)),
    monthlyCredits = credits.filter((e) => e.date.startsWith(month));
  const reminders = schedules
    .map((s) => ({
      ...s,
      due: dueDate(s, month),
      paid:
        s.kind === 'salary'
          ? credits.some((c) => c.key === `schedule-${s._id}-${month}`)
          : expenses.some((e) => e.paymentKey === `schedule-${s._id}-${month}`),
    }))
    .filter((s) => s.due);
  const sum = (items) => items.reduce((n, e) => n + cents(e.amount), 0) / 100;
  res.json({
    data: {
      balance: (cents(sum(credits)) - cents(sum(expenses)) - savedCents(savings)) / 100,
      goalSavings: savedCents(savings) / 100,
      goals: publicGoals(savings),
      income: sum(monthlyCredits),
      spent: sum(monthlyExpenses),
      credits: monthlyCredits,
      reminders,
      incomeReminders: reminders.filter((s) => s.kind === 'salary'),
      expenseReminders: reminders.filter((s) => s.kind !== 'salary'),
      expectedIncome: sum(reminders.filter((s) => s.kind === 'salary' && !s.paid)),
      schedules,
      paid: sum(monthlyExpenses),
      remaining: sum(reminders.filter((s) => s.kind !== 'salary' && !s.paid)),
      categories: Object.entries(
        monthlyExpenses.reduce(
          (a, e) => ({ ...a, [e.category]: (a[e.category] || 0) + cents(e.amount) }),
          {},
        ),
      ).map(([name, total]) => ({ id: name, name: CATEGORIES.find((c) => c.id === name)?.name || name, total: total / 100 })),
    },
  });
});
router.put('/credits/:id', async (req, res) => {
  const b = req.body || {};
  const c = await Credit.findById(req.params.id);
  if (!c) throw new AppError('Income not found', 404);
  if (c.key.startsWith('schedule-'))
    throw new AppError('Reverse this salary entry and confirm the corrected schedule instead.');
  Object.assign(c, { title: title(b.title), amount: amount(b.amount), date: date(b.date) });
  await c.save();
  res.json({ data: c });
});
router.delete('/credits/:id', async (req, res) => {
  const c = await Credit.findByIdAndDelete(req.params.id);
  if (!c) throw new AppError('Income not found', 404);
  res.status(204).end();
});
router.put('/schedules/:id', async (req, res) => {
  const b = req.body || {};
  if (!Number.isInteger(b.day) || b.day < 1 || b.day > 31) throw new AppError('Day must be 1–31.');
  const s = await Schedule.findByIdAndUpdate(
    req.params.id,
    { $set: { title: title(b.title), amount: amount(b.amount), day: b.day } },
    { new: true },
  );
  if (!s) throw new AppError('Schedule not found', 404);
  res.json({ data: s });
});
router.post('/schedules/:id/cancel', async (req, res) => {
  const month = validateMonth(req.body?.month);
  const s = await Schedule.findByIdAndUpdate(
    req.params.id,
    { $set: { cancelledFrom: month } },
    { new: true },
  );
  if (!s) throw new AppError('Schedule not found', 404);
  res.json({ data: s });
});
export default router;
