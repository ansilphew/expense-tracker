import * as service from './expense.service.js';
import { validateExpense } from './expense.validation.js';
export const list = async (req, res) => res.json({ data: await service.listExpenses(req.query) });
export const summary = async (req, res) =>
  res.json({ data: await service.getSummary(req.query.month) });
export const create = async (req, res) =>
  res.status(201).json({ data: await service.createExpense(validateExpense(req.body)) });
export const update = async (req, res) =>
  res.json({ data: await service.updateExpense(req.params.id, validateExpense(req.body)) });
export const remove = async (req, res) => {
  await service.deleteExpense(req.params.id);
  res.status(204).end();
};
