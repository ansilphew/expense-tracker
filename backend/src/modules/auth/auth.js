import { rateLimit } from 'express-rate-limit';
import { Router } from 'express';
import mongoose from 'mongoose';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { AppError } from '../../utils/AppError.js';
export const identity = new AsyncLocalStorage();
export function owned(schema) {
  schema.add({ owner: { type: String, index: true } });
  schema.pre('validate', function () {
    const owner = identity.getStore();
    if (owner) this.owner = owner;
  });
  schema.pre(/^(find|count|delete|update)/, function () {
    const owner = identity.getStore();
    if (!owner) throw new AppError('Sign in required', 401);
    this.where({ owner });
    if (this.getUpdate) {
      const u = this.getUpdate();
      if (u) {
        u.$setOnInsert = { ...u.$setOnInsert, owner };
        this.setUpdate(u);
      }
    }
  });
  schema.pre('aggregate', function () {
    const owner = identity.getStore();
    if (!owner) throw new AppError('Sign in required', 401);
    this.pipeline().unshift({ $match: { owner } });
  });
}
const User = mongoose.model(
  'User',
  new mongoose.Schema({
    email: { type: String, unique: true },
    name: String,
    password: String,
    salt: String,
  }),
);
const Session = mongoose.model(
  'Session',
  new mongoose.Schema({
    hash: { type: String, unique: true },
    user: String,
    expires: { type: Date, index: { expires: 0 } },
  }),
);
const hash = (t) => createHash('sha256').update(t).digest('hex');
export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) throw new AppError('Sign in required', 401);
  const s = await Session.findOne({ hash: hash(token), expires: { $gt: new Date() } });
  if (!s) throw new AppError('Session expired. Sign in again.', 401);
  req.userId = s.user;
  req.token = token;
  identity.run(s.user, next);
}
const router = Router();
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many sign-in attempts. Try again later.' },
  }),
);
for (const action of ['register', 'login'])
  router.post('/' + action, async (req, res) => {
    const { email, password, name } = req.body || {};
    if (
      typeof email !== 'string' ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    )
      throw new AppError('Enter a valid email and a password of 8–128 characters.');
    let user = await User.findOne({ email: email.toLowerCase().trim() });
    if (action === 'register') {
      if (user) throw new AppError('Email already registered.');
      const salt = randomBytes(16).toString('hex');
      try {
        user = await User.create({
          email: email.toLowerCase().trim(),
          name: String(name || '').slice(0, 80),
          salt,
          password: scryptSync(password, salt, 64).toString('hex'),
        });
      } catch (e) {
        if (e.code === 11000) throw new AppError('Email already registered.');
        throw e;
      }
    } else if (
      !user ||
      !timingSafeEqual(Buffer.from(user.password, 'hex'), scryptSync(password, user.salt, 64))
    )
      throw new AppError('Invalid email or password.', 401);
    const token = randomBytes(32).toString('hex');
    await Session.create({
      hash: hash(token),
      user: user.id,
      expires: new Date(Date.now() + 30 * 86400000),
    });
    res.json({ data: { token, user: { id: user.id, email: user.email, name: user.name } } });
  });
router.post('/logout', requireAuth, async (req, res) => {
  await Session.deleteOne({ hash: hash(req.token) });
  res.status(204).end();
});
export default router;
