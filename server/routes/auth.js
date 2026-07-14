import { Router } from 'express';
import crypto from 'crypto';
import db from '../db.js';
import { sendVerificationCode } from '../mailer.js';
import { hashPassword, comparePassword, signToken, authMiddleware } from '../auth.js';

const router = Router();

function generateCode() {
  return crypto.randomInt(100000, 999999).toString();
}

// Send verification code
router.post('/send-code', (req, res) => {
  const { email, type } = req.body;
  if (!email || !type) return res.status(400).json({ error: '缺少参数' });

  // Rate limit: 5 per email per day
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCount = db.prepare(
    'SELECT COUNT(*) as count FROM verification_codes WHERE email = ? AND created_at >= ?'
  ).get(email, today.toISOString());
  if (todayCount.count >= 5) return res.status(429).json({ error: '今日发送次数已达上限' });

  // Check if email already registered (for register)
  if (type === 'register') {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(400).json({ error: '该邮箱已注册' });
  }
  // Check if email exists (for forgot password)
  if (type === 'forgot') {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (!existing) return res.status(400).json({ error: '该邮箱未注册' });
  }

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  db.prepare('INSERT INTO verification_codes (email, code, type, expires_at) VALUES (?, ?, ?, ?)')
    .run(email, code, type, expiresAt);

  sendVerificationCode(email, code, type).catch(err => console.error('Send email failed:', err));
  res.json({ ok: true });
});

// Register
router.post('/register', (req, res) => {
  const { email, password, code } = req.body;
  if (!email || !password || !code) return res.status(400).json({ error: '缺少参数' });

  const record = db.prepare(
    "SELECT * FROM verification_codes WHERE email = ? AND code = ? AND type = 'register' AND used = 0 AND expires_at > datetime('now') ORDER BY id DESC LIMIT 1"
  ).get(email, code);
  if (!record) return res.status(400).json({ error: '验证码错误或已过期' });

  db.prepare('UPDATE verification_codes SET used = 1 WHERE id = ?').run(record.id);

  const hashed = hashPassword(password);
  const result = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)').run(email, hashed);

  // Auto-login: return token
  const token = signToken(result.lastInsertRowid, email);

  res.cookie('token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 30 * 24 * 3600 * 1000,
    path: '/',
  });

  res.json({ ok: true, user: { id: Number(result.lastInsertRowid), email } });
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: '缺少参数' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return res.status(400).json({ error: '邮箱或密码错误' });

  if (!comparePassword(password, user.password)) {
    return res.status(400).json({ error: '邮箱或密码错误' });
  }

  const token = signToken(user.id, user.email);
  res.cookie('token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 30 * 24 * 3600 * 1000,
    path: '/',
  });
  res.json({ ok: true, user: { id: user.id, email: user.email } });
});

// Get current user
router.get('/me', authMiddleware, (req, res) => {
  res.json({ ok: true, user: req.user });
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ ok: true });
});

// Forgot password - send code
router.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: '缺少邮箱' });

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!user) return res.status(400).json({ error: '该邮箱未注册' });

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  db.prepare("INSERT INTO verification_codes (email, code, type, expires_at) VALUES (?, ?, 'forgot', ?)")
    .run(email, code, expiresAt);

  sendVerificationCode(email, code, 'forgot').catch(err => console.error('Send email failed:', err));
  res.json({ ok: true });
});

// Reset password
router.post('/reset-password', (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password) return res.status(400).json({ error: '缺少参数' });

  const record = db.prepare(
    "SELECT * FROM verification_codes WHERE email = ? AND code = ? AND type = 'forgot' AND used = 0 AND expires_at > datetime('now') ORDER BY id DESC LIMIT 1"
  ).get(email, code);
  if (!record) return res.status(400).json({ error: '验证码错误或已过期' });

  db.prepare('UPDATE verification_codes SET used = 1 WHERE id = ?').run(record.id);

  const hashed = hashPassword(password);
  db.prepare('UPDATE users SET password = ? WHERE email = ?').run(hashed, email);

  res.json({ ok: true });
});

export default router;
