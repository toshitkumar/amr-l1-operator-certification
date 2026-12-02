import crypto from 'node:crypto';
import express from 'express';
import { db, hashPassword, logAudit, verifyPassword } from '../config/db.js';
import { requireAuth, sanitizeText, signToken } from '../middleware/auth.js';
import { ACTIVITY_TYPES, recordAndSendStatement } from '../xapi/xapiService.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const fullName = sanitizeText(req.body?.full_name, 120);
    const email = sanitizeText(req.body?.email, 180).toLowerCase();
    const password = String(req.body?.password || '');
    const employeeId = sanitizeText(req.body?.employee_id, 50);
    const siteName = sanitizeText(req.body?.site_name || 'Warehouse Zone A', 100);

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const now = new Date().toISOString();
    const user = {
      id: crypto.randomUUID(),
      full_name: fullName,
      email,
      role: 'learner',
      employee_id: employeeId || `OPR-${Math.floor(1000 + Math.random() * 9000)}`,
      site_name: siteName,
      registration_uuid: crypto.randomUUID(),
      created_at: now,
    };

    db.prepare(
      `INSERT INTO users (id, full_name, email, password_hash, role, employee_id, site_name, registration_uuid, created_at, last_login_at)
       VALUES (?, ?, ?, ?, 'learner', ?, ?, ?, ?, ?)`
    ).run(
      user.id,
      user.full_name,
      user.email,
      hashPassword(password),
      user.employee_id,
      user.site_name,
      user.registration_uuid,
      now,
      now
    );

    logAudit(user.id, 'user_registered', 'user', user.id, { email: user.email });
    await recordAndSendStatement(user, {
      verbKey: 'initialized',
      objectId: '',
      objectName: 'AMR L1 Operator Certification',
      objectDescription: 'Learner enrolled and initialized AMR L1 Operator Certification course.',
      objectType: ACTIVITY_TYPES.course,
    }).catch(() => {});

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed: ' + err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = sanitizeText(req.body?.email, 180).toLowerCase();
    const password = String(req.body?.password || '');
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row || !verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const now = new Date().toISOString();
    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, row.id);

    const user = {
      id: row.id,
      full_name: row.full_name,
      email: row.email,
      role: row.role,
      employee_id: row.employee_id,
      site_name: row.site_name,
      registration_uuid: row.registration_uuid,
      created_at: row.created_at,
    };

    logAudit(user.id, 'user_login', 'user', user.id, { role: user.role });
    if (user.role === 'learner') {
      await recordAndSendStatement(user, {
        verbKey: 'initialized',
        objectId: '',
        objectName: 'AMR L1 Operator Certification',
        objectDescription: 'Learner launched the AMR L1 Operator Certification course.',
        objectType: ACTIVITY_TYPES.course,
      }).catch(() => {});
    }

    return res.json({ token: signToken(user), user });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed: ' + err.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
