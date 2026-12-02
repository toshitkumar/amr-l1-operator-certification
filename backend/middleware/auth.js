/**
 * Stateless signed HMAC-SHA256 JWT authentication + RBAC middleware + input sanitization.
 */
import crypto from 'node:crypto';
import { db } from '../config/db.js';

const TOKEN_SECRET = process.env.AMR_JWT_SECRET || 'amr-l1-jwt-secret-change-in-production-2026';
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function b64urlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function b64urlDecode(str) {
  return Buffer.from(str, 'base64url').toString('utf8');
}

export function signToken(user) {
  const header = b64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const payload = b64urlEncode(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.full_name,
      reg: user.registration_uuid,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    })
  );
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}

export function verifyToken(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const [header, payload, sig] = parts;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(`${header}.${payload}`).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const data = JSON.parse(b64urlDecode(payload));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export function sanitizeText(val, maxLen = 250) {
  return String(val ?? '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  let token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token && req.query && req.query.token) {
    token = String(req.query.token);
  }
  const claims = verifyToken(token);
  if (!claims) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const user = db
    .prepare('SELECT id, full_name, email, role, employee_id, site_name, registration_uuid, created_at FROM users WHERE id = ?')
    .get(claims.sub);
  if (!user) {
    return res.status(401).json({ error: 'Account not found.' });
  }
  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator permission required.' });
  }
  next();
}
