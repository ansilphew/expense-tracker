import { Router } from 'express';
import mongoose from 'mongoose';
import { Savings, savedCents } from './goals.model.js';
import { Credit } from '../finance/finance.model.js';
import Expense from '../expenses/expense.model.js';
import { amount, cents, date, title } from '../finance/finance.validation.js';
import { AppError } from '../../utils/AppError.js';
const router = Router();
router.post('/', async (req, res) => {
  const b = req.body || {};
  const goal = { _id: new mongoose.Types.ObjectId(), title: title(b.title), target: cents(amount(b.target)), wishDate: date(b.wishDate), saved: 0, contributions: [], kind: b.kind };
  if (!['bike', 'trip', 'home', 'other'].includes(b.kind)) throw new AppError('Choose a goal type.');
  await Savings.init();
  try {
    await Savings.findOneAndUpdate({ owner: req.userId }, { $setOnInsert: { goals: [], version: 0 } }, { upsert: true });
  } catch (e) { if (e.code !== 11000) throw e; }
  await Savings.updateOne({}, { $push: { goals: goal }, $inc: { version: 1 } });
  res.status(201).json({ data: { id: goal._id } });
});
router.post('/:id/contributions', async (req, res) => {
  const b = req.body || {};
  const value = cents(amount(b.amount));
  const when = date(b.date);
  if (typeof b.key !== 'string' || !/^[a-zA-Z0-9-]{8,100}$/.test(b.key)) throw new AppError('Invalid request key.');
  for (let attempt = 0; attempt < 8; attempt++) {
    const account = await Savings.findOne().lean();
    const goal = account?.goals.find((g) => String(g._id) === req.params.id);
    if (!goal) throw new AppError('Goal not found.', 404);
    const previous = goal.contributions.find((c) => c.key === b.key);
    if (previous) {
      if (previous.amount !== value) throw new AppError('This request was already used for another amount.', 409);
      return res.json({ data: { saved: goal.saved / 100 } });
    }
    if (value > goal.target - goal.saved) throw new AppError('This amount exceeds what is left for your goal.');
    const [credits, expenses] = await Promise.all([Credit.find().lean(), Expense.find().lean()]);
    const balance = credits.reduce((s, c) => s + cents(c.amount), 0) - expenses.reduce((s, e) => s + cents(e.amount), 0) - savedCents(account);
    if (value > balance) throw new AppError('Your available balance is too low for this contribution.');
    const result = await Savings.updateOne({ version: account.version, 'goals._id': goal._id }, {
      $inc: { version: 1, 'goals.$.saved': value },
      $push: { 'goals.$.contributions': { key: b.key, amount: value, date: when } },
    });
    if (result.modifiedCount) return res.status(201).json({ data: { saved: (goal.saved + value) / 100 } });
  }
  throw new AppError('Your savings changed. Please try again.', 409);
});
router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid goal.');
  const result = await Savings.updateOne({ 'goals._id': req.params.id }, { $pull: { goals: { _id: req.params.id } }, $inc: { version: 1 } });
  if (!result.modifiedCount) throw new AppError('Goal not found.', 404);
  res.status(204).end();
});
export default router;
