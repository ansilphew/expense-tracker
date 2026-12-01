import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app/app.js';
test('goals reserve funds, isolate owners and safely handle concurrent retries', { skip: !process.env.RUN_DB_TESTS }, async () => {
  await mongoose.connect('mongodb://127.0.0.1:27017', { dbName: `goals_test_${Date.now()}`, serverSelectionTimeoutMS: 3000 });
  try {
    async function register(email) {
      const res = await request(app).post('/api/auth/register').send({ email, password: 'test-password-123' });
      assert.equal(res.status, 200); return `Bearer ${res.body.data.token}`;
    }
    const auth = await register('goal@example.test'), other = await register('other@example.test');
    const send = (method, path, body, token = auth) => request(app)[method]('/api' + path).set('Authorization', token).send(body);
    assert.equal((await send('post', '/finance/credits', { title: 'Balance', amount: 1000, date: '2026-12-01', key: 'balance-12345' })).status, 201);
    const make = async (title, target = 1000) => {
      const res = await send('post', '/goals', { title, target, wishDate: '2027-05-01', kind: 'bike' });
      assert.equal(res.status, 201); return res.body.data.id;
    };
    const bike = await make('Bike'), trip = await make('Trip');
    const add = (id, amount, key, token) => send('post', `/goals/${id}/contributions`, { amount, key, date: '2026-12-01' }, token);
    assert.equal((await add(bike, 100, 'other-owner', other)).status, 404);
    const results = await Promise.all([add(bike, 700, 'bike-save-1'), add(trip, 700, 'trip-save-1')]);
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 400]);
    const winner = results[0].status === 201 ? bike : trip;
    const key = winner === bike ? 'bike-save-1' : 'trip-save-1';
    assert.equal((await add(winner, 700, key)).status, 200);
    const finance = async () => (await send('get', '/finance?month=2026-12')).body.data;
    let state = await finance();
    assert.equal(state.balance, 300); assert.equal(state.goalSavings, 700); assert.equal(state.spent, 0);
    assert.equal((await add(winner, 301, 'too-much-1')).status, 400);
    assert.equal((await add(winner, -1, 'negative-1')).status, 400);
    assert.equal((await add(winner, 0.001, 'decimals-1')).status, 400);
    const retries = await Promise.all([add(winner, 300, 'finish-goal'), add(winner, 300, 'finish-goal')]);
    assert.deepEqual(retries.map((r) => r.status).sort(), [200, 201]);
    state = await finance(); assert.equal(state.balance, 0); assert.equal(state.goalSavings, 1000);
    assert.equal(state.goals.find((g) => g._id === winner).contributions.length, 2);
    assert.equal((await add(winner, 1, 'overfund-1')).status, 400);
    assert.equal((await send('delete', `/goals/${winner}`, undefined, other)).status, 404);
    assert.equal((await send('delete', `/goals/${winner}`)).status, 204);
    state = await finance(); assert.equal(state.balance, 1000); assert.equal(state.goalSavings, 0);
    assert.equal((await send('get', '/finance?month=2026-12', undefined, other)).body.data.goals.length, 0);
  } finally { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); }
});
