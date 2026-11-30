import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import rawRequest from 'supertest';
let token;
const request = (app) =>
  Object.fromEntries(
    ['get', 'post', 'put', 'delete'].map((method) => [
      method,
      (path) => rawRequest(app)[method](path).set('Authorization', `Bearer ${token}`),
    ]),
  );
import app from '../src/app/app.js';
test(
  'income, concurrent bill confirmation and balance reconcile',
  { skip: !process.env.RUN_DB_TESTS },
  async () => {
    await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017', {
      dbName: `luma_test_${Date.now()}`,
      serverSelectionTimeoutMS: 5000,
    });
    try {
      await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
      const login = await rawRequest(app)
        .post('/api/auth/register')
        .send({ email: 'one@example.com', password: 'test-password-123' })
        .expect(200);
      token = login.body.data.token;
      const other = await rawRequest(app)
        .post('/api/auth/register')
        .send({ email: 'two@example.com', password: 'test-password-123' })
        .expect(200);
      const credit = {
        title: 'Salary',
        amount: 10000,
        date: '2026-11-01',
        key: 'test-credit-0001',
      };
      await request(app).post('/api/finance/credits').send(credit).expect(201);
      await request(app).post('/api/finance/credits').send(credit).expect(201);
      const bill = await request(app)
        .post('/api/finance/schedules')
        .send({ title: 'Rent', amount: 2000, day: 1, start: '2026-11', duration: 0, kind: 'bill' })
        .expect(201);
      const url = `/api/finance/schedules/${bill.body.data._id}/confirm`;
      await Promise.all(
        Array.from({ length: 4 }, () =>
          request(app).post(url).send({ month: '2026-11', today: '2026-11-30' }).expect(200),
        ),
      );
      const response = await request(app).get('/api/finance?month=2026-11').expect(200);
      assert.equal(response.body.data.balance, 8000);
      assert.equal(response.body.data.spent, 2000);
      assert.equal(response.body.data.paid, 2000);
      assert.equal(response.body.data.remaining, 0);
      await request(app).post(url).send({ month: '2026-12', today: '2026-11-30' }).expect(400);
      const isolated = await rawRequest(app)
        .get('/api/finance?month=2026-11')
        .set('Authorization', `Bearer ${other.body.data.token}`)
        .expect(200);
      assert.equal(isolated.body.data.balance, 0);
      await rawRequest(app)
        .put(`/api/finance/schedules/${bill.body.data._id}`)
        .set('Authorization', `Bearer ${other.body.data.token}`)
        .send({ title: 'Hijack', amount: 3, day: 2 })
        .expect(404);
      const creditId = response.body.data.credits[0]._id;
      await request(app)
        .put(`/api/finance/credits/${creditId}`)
        .send({ title: 'Corrected', amount: 12000, date: '2026-11-01' })
        .expect(200);
      await request(app)
        .post(`/api/finance/schedules/${bill.body.data._id}/cancel`)
        .send({ month: '2026-12' })
        .expect(200);
      const next = await request(app).get('/api/finance?month=2026-12').expect(200);
      assert.equal(next.body.data.reminders.length, 0);
      await request(app).delete(`/api/finance/credits/${creditId}`).expect(204);
      await request(app).post('/api/auth/logout').expect(204);
      await request(app).get('/api/finance?month=2026-11').expect(401);
    } finally {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  },
);
