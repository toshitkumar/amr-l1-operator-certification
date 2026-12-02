/**
 * Zero-config SQLite database using Node 24 built-in `node:sqlite`.
 * Schema mirrors database/migrations/001_initial_postgresql.sql 1:1.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const DATA_DIR = process.env.AMR_DATA_DIR
  ? path.resolve(process.env.AMR_DATA_DIR)
  : path.join(ROOT, 'database', 'data');

fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = process.env.AMR_DB_PATH || path.join(DATA_DIR, 'amr_certification.sqlite3');

export const db = new DatabaseSync(DB_PATH);

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// AES-256-GCM encryption for stored LRS secrets (never sent back in plaintext)
const SECRET_KEY = crypto
  .createHash('sha256')
  .update(process.env.AMR_MASTER_KEY || 'amr-l1-local-master-key-change-in-production')
  .digest();

export function encryptSecret(plain) {
  if (!plain) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', SECRET_KEY, iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
}

export function decryptSecret(encoded) {
  if (!encoded) return '';
  const parts = String(encoded).split(':');
  if (parts.length !== 3) return '';
  try {
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = crypto.createDecipheriv('aes-256-gcm', SECRET_KEY, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    return Buffer.concat([
      decipher.update(Buffer.from(dataHex, 'hex')),
      decipher.final(),
    ]).toString('utf8');
  } catch {
    return '';
  }
}

export function logAudit(actorUserId, action, targetType = '', targetId = '', details = {}) {
  try {
    db.prepare(
      `INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, details_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      actorUserId || null,
      String(action).slice(0, 100),
      String(targetType || '').slice(0, 60),
      String(targetId || '').slice(0, 120),
      JSON.stringify(details || {}),
      new Date().toISOString()
    );
  } catch {
    // Audit logging should never crash a primary request
  }
}

export function initDatabase() {
  const schemaPath = path.join(ROOT, 'database', 'schemas', 'sqlite_schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(sql);

  const now = new Date().toISOString();

  // Seed default course settings
  const hasSettings = db.prepare('SELECT id FROM course_settings WHERE id = 1').get();
  if (!hasSettings) {
    db.prepare(
      `INSERT INTO course_settings (
        id, course_title, course_activity_id, issuing_organization,
        signatory_name, signatory_title, module_pass_threshold,
        final_exam_pass_threshold, final_exam_max_attempts,
        require_safety_checkpoints, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, 80, 80, 3, 1, ?)`
    ).run(
      'AMR L1 Operator Certification',
      'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
      'Industrial Robotics Training Academy (AMR L1 Program)',
      'Director of Robotics Operations',
      'Authorized Training Signatory',
      now
    );
  }

  // Seed default xAPI config (Standalone Mode A by default)
  const hasXapi = db.prepare('SELECT id FROM xapi_config WHERE id = 1').get();
  if (!hasXapi) {
    db.prepare(
      `INSERT INTO xapi_config (
        id, mode, lrs_endpoint, auth_method, auth_username, auth_secret_enc,
        course_activity_id, xapi_version, batch_enabled, updated_at
      ) VALUES (1, 'standalone', '', 'basic', '', '', ?, '1.0.3', 1, ?)`
    ).run('https://training.greyorange-amr.local/courses/amr-l1-operator-certification', now);
  }

  // Seed demo Admin and Demo Learner accounts (if missing)
  const adminEmail = 'admin@amrl1.local';
  if (!db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail)) {
    db.prepare(
      `INSERT INTO users (id, full_name, email, password_hash, role, employee_id, site_name, registration_uuid, created_at)
       VALUES (?, ?, ?, ?, 'admin', ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      'Training Administrator',
      adminEmail,
      hashPassword('Admin@123'),
      'ADM-001',
      'Central Operations Hub',
      crypto.randomUUID(),
      now
    );
  }

  const learnerEmail = 'operator@amrl1.local';
  if (!db.prepare('SELECT id FROM users WHERE email = ?').get(learnerEmail)) {
    db.prepare(
      `INSERT INTO users (id, full_name, email, password_hash, role, employee_id, site_name, registration_uuid, created_at)
       VALUES (?, ?, ?, ?, 'learner', ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      'Toshit Kumar',
      learnerEmail,
      hashPassword('Operator@123'),
      'OPR-1042',
      'Fulfillment Center 01',
      crypto.randomUUID(),
      now
    );
  }
}

initDatabase();
