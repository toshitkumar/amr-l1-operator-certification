import express from 'express';
import { db, encryptSecret, logAudit } from '../config/db.js';
import { requireAdmin, requireAuth, sanitizeText } from '../middleware/auth.js';
import {
  ACTIVITY_TYPES,
  buildStatement,
  getXapiConfig,
  recordAndSendStatement,
  retryFailedStatements,
  testLrsConnection,
  validateStatement,
} from '../xapi/xapiService.js';

const router = express.Router();

// Public-safe xAPI config (NEVER returns auth_secret)
router.get('/config', requireAuth, (req, res) => {
  const cfg = getXapiConfig(false);
  const counts = db
    .prepare(
      `SELECT delivery_status, COUNT(*) AS cnt FROM xapi_statements GROUP BY delivery_status`
    )
    .all();
  const stats = { stored_local: 0, sent: 0, queued: 0, failed: 0 };
  for (const c of counts) stats[c.delivery_status] = c.cnt;
  res.json({ config: cfg, stats });
});

// Update xAPI configuration (Admin only — encrypts LRS secret server-side)
router.post('/config', requireAuth, requireAdmin, (req, res) => {
  const mode = req.body?.mode === 'lms' ? 'lms' : 'standalone';
  const lrsEndpoint = sanitizeText(req.body?.lrs_endpoint || '', 300);
  const authMethod = ['basic', 'bearer', 'none'].includes(req.body?.auth_method) ? req.body.auth_method : 'basic';
  const authUsername = sanitizeText(req.body?.auth_username || '', 160);
  const rawSecret = req.body?.auth_secret !== undefined ? String(req.body.auth_secret) : null;
  const courseActivityId =
    sanitizeText(req.body?.course_activity_id || '', 300) ||
    'https://training.greyorange-amr.local/courses/amr-l1-operator-certification';
  const xapiVersion = sanitizeText(req.body?.xapi_version || '1.0.3', 16);
  const batchEnabled = req.body?.batch_enabled !== false ? 1 : 0;

  const existing = db.prepare('SELECT auth_secret_enc FROM xapi_config WHERE id = 1').get();
  const secretEnc =
    rawSecret === null
      ? existing?.auth_secret_enc || ''
      : rawSecret === ''
      ? ''
      : encryptSecret(rawSecret);

  db.prepare(
    `UPDATE xapi_config
     SET mode = ?, lrs_endpoint = ?, auth_method = ?, auth_username = ?, auth_secret_enc = ?,
         course_activity_id = ?, xapi_version = ?, batch_enabled = ?, updated_at = ?
     WHERE id = 1`
  ).run(
    mode,
    lrsEndpoint,
    authMethod,
    authUsername,
    secretEnc,
    courseActivityId,
    xapiVersion,
    batchEnabled,
    new Date().toISOString()
  );

  logAudit(req.user.id, 'xapi_config_updated', 'xapi_config', '1', { mode, lrsEndpoint, authMethod });
  res.json({ ok: true, config: getXapiConfig(false) });
});

// Test LRS connection via secure server-side proxy
router.post('/test-connection', requireAuth, requireAdmin, async (req, res) => {
  const saved = getXapiConfig(true);
  const override = {
    ...saved,
    lrs_endpoint: req.body?.lrs_endpoint || saved.lrs_endpoint,
    auth_method: req.body?.auth_method || saved.auth_method,
    auth_username: req.body?.auth_username ?? saved.auth_username,
    auth_secret: req.body?.auth_secret ? String(req.body.auth_secret) : saved.auth_secret,
    xapi_version: req.body?.xapi_version || saved.xapi_version || '1.0.3',
  };
  const result = await testLrsConnection(override);
  res.json(result);
});

// Record & dispatch an xAPI statement via backend proxy
router.post('/statement', requireAuth, async (req, res) => {
  try {
    const out = await recordAndSendStatement(req.user, {
      id: req.body?.id,
      verbKey: req.body?.verbKey || 'experienced',
      objectId: req.body?.objectId || '',
      objectName: req.body?.objectName || 'AMR L1 Operator Certification',
      objectDescription: req.body?.objectDescription || '',
      objectType: req.body?.objectType || ACTIVITY_TYPES.interaction,
      registration: req.body?.registration || req.user.registration_uuid,
      parentActivityId: req.body?.parentActivityId,
      parentActivityName: req.body?.parentActivityName,
      result: req.body?.result,
      extensions: req.body?.extensions,
    });
    res.status(201).json(out);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Retry failed/queued statements in batch
router.post('/retry-queue', requireAuth, requireAdmin, async (req, res) => {
  const result = await retryFailedStatements();
  res.json(result);
});

// View xAPI statement logs (Admin sees all; Learner sees own statements)
router.get('/logs', requireAuth, (req, res) => {
  const limit = Math.min(100, Math.max(5, Number(req.query.limit || 40)));
  const rows =
    req.user.role === 'admin'
      ? db.prepare('SELECT * FROM xapi_statements ORDER BY created_at DESC LIMIT ?').all(limit)
      : db
          .prepare('SELECT * FROM xapi_statements WHERE user_id = ? ORDER BY created_at DESC LIMIT ?')
          .all(req.user.id, limit);

  res.json({
    logs: rows.map((r) => ({
      ...r,
      statement: JSON.parse(r.statement_json),
    })),
  });
});

// Sample validated xAPI 1.0.3 statement preview
router.get('/sample', requireAuth, (req, res) => {
  const sample = buildStatement({
    actor: { name: req.user.full_name, email: req.user.email },
    verbKey: 'passed',
    objectId: 'assessments/final-certification-exam',
    objectName: 'AMR L1 Final Certification Examination',
    objectDescription: '30-question final certification assessment for AMR L1 Operators',
    objectType: ACTIVITY_TYPES.assessment,
    registration: req.user.registration_uuid,
    result: {
      completion: true,
      success: true,
      score: { raw: 27, min: 0, max: 30 },
      durationSeconds: 740,
    },
  });
  const validation = validateStatement(sample);
  res.json({ sample, validation });
});

export default router;
