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

import { salaryPayment } from '../src/modules/finance/finance.validation.js';
test('salary supports no deduction, fractional deductions and full deduction without double expense',()=>{
  assert.deepEqual(salaryPayment(100.5, 0.25),{grossAmount:100.5,deduction:0.25,amount:100.25});
  assert.equal(salaryPayment(100).amount,100);
  assert.equal(salaryPayment(100,100).amount,0);
  for(const deduction of [-1,101,NaN,Infinity,'10',0.001])assert.throws(()=>salaryPayment(100,deduction));
});
