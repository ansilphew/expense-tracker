import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app/app.js';
import { validateExpense, validateMonth } from '../src/modules/expenses/expense.validation.js';
const valid = { title: ' Lunch ', amount: 12.5, category: 'food', date: '2026-11-30' };
test('normalizes valid expenses and drops unknown fields', () => {
  assert.deepEqual(validateExpense({ ...valid, admin: true }), {
    ...valid,
    title: 'Lunch',
    note: '',
  });
});
for (const [name, changes] of Object.entries({
  zero: { amount: 0 },
  negative: { amount: -1 },
  precision: { amount: 1.001 },
  infinite: { amount: Infinity },
  category: { category: 'invalid' },
  date: { date: '2026-02-30' },
  title: { title: ' ' },
  note: { note: 23 },
})) {
  test(`rejects invalid ${name}`, () =>
    assert.throws(() => validateExpense({ ...valid, ...changes })));
}
test('month rejects malformed input', () => {
  assert.equal(validateMonth('2026-11'), '2026-11');
  assert.throws(() => validateMonth('2026-13'));
  assert.throws(() => validateMonth('.*'));
});
test('health and categories routes', async () => {
  await request(app).get('/api/health').expect(200);
  const result = await request(app).get('/api/categories').expect(200);
  assert.equal(result.body.data.length, 6);
});
test('invalid writes fail before accessing database', async () => {
  await request(app).post('/api/expenses').send({}).expect(401);
  await request(app).delete('/api/expenses/bad').expect(401);
});
test('unknown routes and malformed JSON return JSON errors', async () => {
  await request(app).get('/missing').expect(404);
  const response = await request(app)
    .post('/api/expenses')
    .set('Content-Type', 'application/json')
    .send('{')
    .expect(400);
  assert.ok(response.body.message);
});
