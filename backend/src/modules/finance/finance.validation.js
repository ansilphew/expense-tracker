import { AppError } from '../../utils/AppError.js';
export const cents = (n) => Math.round(n * 100);
export function amount(value) {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value <= 0 ||
    value > 1e9 ||
    Math.abs(value * 100 - Math.round(value * 100)) > 0.00001
  )
    throw new AppError('Enter a positive amount with at most two decimals.');
  return value;
}
export function title(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 80)
    throw new AppError('Enter a name, up to 80 characters.');
  return value.trim();
}
export function date(value) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value || '') ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    throw new AppError('Enter a valid date.');
  return value;
}
export function dueDate(schedule, month) {
  if (schedule.cancelledFrom && month >= schedule.cancelledFrom) return null;
  const [year, m] = month.split('-').map(Number);
  const [sy, sm] = schedule.start.split('-').map(Number);
  const offset = (year - sy) * 12 + m - sm;
  if (offset < 0 || (schedule.duration && offset >= schedule.duration)) return null;
  return `${month}-${String(Math.min(schedule.day, new Date(year, m, 0).getDate())).padStart(2, '0')}`;
}

export function salaryPayment(gross, value = 0) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 ||
      value > gross || Math.abs(value * 100 - cents(value)) > 0.00001)
    throw new AppError('Deduction must be between zero and the salary amount, with up to two decimals.');
  return { grossAmount: gross, deduction: value, amount: (cents(gross) - cents(value)) / 100 };
}
