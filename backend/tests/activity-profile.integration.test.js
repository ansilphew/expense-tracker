import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app/app.js';

test('history/calendar ledger pagination, daily totals and profile/password lifecycle', {skip:!process.env.RUN_DB_TESTS}, async()=>{
 await mongoose.connect(process.env.TEST_MONGO_URI||'mongodb://127.0.0.1:27017',{dbName:`luma_activity_test_${Date.now()}`,serverSelectionTimeoutMS:5000});
 try{
  await Promise.all(Object.values(mongoose.models).map(m=>m.init()));
  const credentials={email:'activity@example.test',password:'original-password-123'};
  const user=(await request(app).post('/api/auth/register').send(credentials).expect(200)).body.data;
  const second=(await request(app).post('/api/auth/login').send(credentials).expect(200)).body.data;
  const other=(await request(app).post('/api/auth/register').send({email:'other@example.test',password:'other-password-123'}).expect(200)).body.data;
  const call=(method,path,token=user.token)=>request(app)[method]('/api'+path).set('Authorization',`Bearer ${token}`);
  await Promise.all(Array.from({length:56},(_,i)=>call('post','/expenses').send({title:`Expense ${i}`,amount:100.01,category:'food',date:i<35?'2026-11-30':'2026-11-29'}).expect(201)));
  await call('post','/finance/credits').send({title:'Income',amount:2500.25,date:'2026-11-30',key:'activity-credit-001'}).expect(201);
  const get=async query=>(await call('get','/finance/transactions?month=2026-11'+query).expect(200)).body.data;
  const first=await get(''),secondPage=await get('&page=2');
  assert.equal(first.items.length,50);assert.equal(first.hasMore,true);assert.equal(secondPage.items.length,7);assert.equal(secondPage.hasMore,false);
  assert.equal(new Set([...first.items,...secondPage.items].map(i=>i._id)).size,57);
  assert.equal(first.totals.expense,5600.56);assert.equal(first.totals.income,2500.25);
  assert.equal(first.days['2026-11-30'].expenseCount,35);assert.equal(first.days['2026-11-29'].expenseCount,21);
  const day=await get('&date=2026-11-30');assert.equal(day.items.length,36);assert.equal(day.totals.expense,3500.35);assert.equal(day.totals.income,2500.25);assert.ok(day.items.every(i=>i.date==='2026-11-30'));
  const income=await get('&type=income');assert.equal(income.items.length,1);assert.equal(income.items[0].type,'income');
  const expenses=await get('&type=expense');assert.ok(expenses.items.every(i=>i.type==='expense'));
  const empty=await get('&date=2026-11-28');assert.equal(empty.items.length,0);assert.equal(empty.totals.expense,0);assert.equal(empty.totals.income,0);
  const privateData=(await call('get','/finance/transactions?month=2026-11',other.token).expect(200)).body.data;assert.equal(privateData.items.length,0);assert.deepEqual(privateData.days,{});
  for(const query of ['month=bad','month=2026-11&date=2026-11-31','month=2026-11&date=2026-12-01','month=2026-11&type=bad','month=2026-11&page=0','month=2026-11&page=NaN'])await call('get','/finance/transactions?'+query).expect(400);
  await request(app).get('/api/finance/transactions?month=2026-11').expect(401);
  const profile=(await call('get','/auth/profile').expect(200)).body.data;assert.equal(profile.email,credentials.email);assert.equal(profile.password,undefined);assert.equal(profile.salt,undefined);
  await call('put','/auth/profile').send({name:' '}).expect(400);
  const updated=(await call('put','/auth/profile').send({name:' Alex Morgan ',email:'hijack@example.test'}).expect(200)).body.data;assert.equal(updated.name,'Alex Morgan');assert.equal(updated.email,credentials.email);
  await call('post','/auth/password').send({currentPassword:'incorrect-password',newPassword:'new-password-123'}).expect(400);
  await call('post','/auth/password').send({currentPassword:credentials.password,newPassword:'short'}).expect(400);
  await call('post','/auth/password').send({currentPassword:credentials.password,newPassword:credentials.password}).expect(400);
  await call('post','/auth/password').send({currentPassword:credentials.password,newPassword:'new-password-123'}).expect(200);
  await call('get','/auth/profile').expect(200);
  await call('get','/auth/profile',second.token).expect(401);
  await request(app).post('/api/auth/login').send(credentials).expect(401);
  await request(app).post('/api/auth/login').send({...credentials,password:'new-password-123'}).expect(200);
  await call('get','/auth/profile',other.token).expect(200);
  await call('post','/auth/logout').expect(204);
  await call('get','/auth/profile').expect(401);
 }finally{await mongoose.connection.dropDatabase();await mongoose.disconnect();}
});
