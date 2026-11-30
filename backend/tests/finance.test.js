import test from 'node:test';
import assert from 'node:assert/strict';
import { dueDate } from '../src/modules/finance/finance.routes.js';
test('monthly dates clamp to short months and leap years', () => {
  assert.equal(dueDate({ start: '2026-01', day: 31, duration: 0 }, '2026-02'), '2026-02-28');
  assert.equal(dueDate({ start: '2024-01', day: 31, duration: 0 }, '2024-02'), '2024-02-29');
});
test('EMI duration includes first month and excludes completed months', () => {
  const s = { start: '2026-11', day: 10, duration: 3 };
  assert.equal(dueDate(s, '2026-10'), null);
  assert.equal(dueDate(s, '2027-01'), '2027-01-10');
  assert.equal(dueDate(s, '2027-02'), null);
});
