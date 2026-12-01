import mongoose from 'mongoose';
import { owned } from '../auth/auth.js';
const goal = new mongoose.Schema({
  title: String, target: Number, wishDate: String, kind: String,
  saved: { type: Number, default: 0 },
  contributions: [{ key: String, amount: Number, date: String }],
});
// One account document makes transfers across goals atomic, including retries.
const schema = new mongoose.Schema({
  owner: { type: String, unique: true },
  version: { type: Number, default: 0 },
  goals: [goal],
});
schema.plugin(owned);
export const Savings = mongoose.model('Savings', schema);
export const savedCents = (account) => (account?.goals || []).reduce((sum, goal) => sum + goal.saved, 0);
export const publicGoals = (account) => (account?.goals || []).map((g) => ({
  ...g, target: g.target / 100, saved: g.saved / 100,
  contributions: g.contributions.map((c) => ({ ...c, amount: c.amount / 100 })),
}));
