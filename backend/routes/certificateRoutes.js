import crypto from 'node:crypto';
import express from 'express';
import { db, logAudit } from '../config/db.js';
import { requireAdmin, requireAuth, sanitizeText } from '../middleware/auth.js';
import { generateCertificatePdfBuffer } from '../services/certificatePdf.js';
import { computeLearnerSummary, getCourseSettings } from '../services/eligibility.js';
import { ACTIVITY_TYPES, recordAndSendStatement } from '../xapi/xapiService.js';

const router = express.Router();

function generateUniqueCertCode() {
  const year = new Date().getFullYear();
  for (let i = 0; i < 10; i++) {
    const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
    const code = `AMR-L1-${year}-${rand}`;
    const dup = db.prepare('SELECT id FROM certificates WHERE certificate_code = ?').get(code);
    if (!dup) return code;
  }
  return `AMR-L1-${year}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

// Issue certificate (strict server-side eligibility check: never issues for incomplete/failed learners)
router.post('/issue', requireAuth, async (req, res) => {
  const summary = computeLearnerSummary(req.user.id);
  if (summary.certificate) {
    return res.json({ certificate: summary.certificate, existing: true });
  }

  if (!summary.eligibleForCertificate) {
    const missing = [];
    if (summary.completedModules < 10) missing.push(`Complete all 10 modules (${summary.completedModules}/10 done)`);
    if (!summary.safetyCheckpointPassed) missing.push('Pass Module 03 Mandatory Safety Checkpoint');
    if (!summary.practical.safetyGatePassed) missing.push('Pass all mandatory safety-critical practical tasks');
    if (!summary.practical.allPassed) missing.push(`Complete all 10 practical tasks (${summary.practical.completedCount}/10 passed)`);
    if (!summary.finalExam.passed) missing.push(`Pass the 30-question Final Exam (>= ${summary.finalExam.passThreshold}%)`);
    return res.status(403).json({
      error: 'You are not eligible for certification yet.',
      missing,
    });
  }

  const settings = getCourseSettings();
  const certCode = generateUniqueCertCode();
  const now = new Date().toISOString();
  const certId = crypto.randomUUID();
  const trainingMinutes = Math.max(15, summary.totalLearningMinutes);

  db.prepare(
    `INSERT INTO certificates (
      id, certificate_code, user_id, learner_name, course_name, final_score,
      training_minutes, issuing_organization, status, issued_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'valid', ?)`
  ).run(
    certId,
    certCode,
    req.user.id,
    req.user.full_name,
    settings.course_title,
    summary.finalExam.bestScore,
    trainingMinutes,
    settings.issuing_organization,
    now
  );

  const cert = db.prepare('SELECT * FROM certificates WHERE id = ?').get(certId);
  logAudit(req.user.id, 'certificate_issued', 'certificate', certCode, { score: cert.final_score });

  await recordAndSendStatement(req.user, {
    verbKey: 'earned',
    objectId: `certificates/${certCode}`,
    objectName: `AMR L1 Operator Certification (${certCode})`,
    objectDescription: `Official digital certificate issued to ${req.user.full_name}`,
    objectType: ACTIVITY_TYPES.certificate,
    result: {
      completion: true,
      success: true,
      score: { raw: Math.round(cert.final_score), min: 0, max: 100 },
    },
    extensions: {
      'https://training.greyorange-amr.local/xapi/extensions/certificate-id': certCode,
    },
  }).catch(() => {});

  return res.status(201).json({ certificate: cert, existing: false });
});

// Learner gets their own certificate
router.get('/mine', requireAuth, (req, res) => {
  const cert = db
    .prepare('SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC LIMIT 1')
    .get(req.user.id);
  const settings = getCourseSettings();
  res.json({ certificate: cert || null, settings });
});

// Download print-ready A4 Landscape PDF with QR code
router.get('/:code/pdf', async (req, res) => {
  try {
    const code = sanitizeText(req.params.code, 40);
    const cert = db.prepare('SELECT * FROM certificates WHERE certificate_code = ?').get(code);
    if (!cert) {
      return res.status(404).json({ error: 'Certificate not found.' });
    }
    const settings = getCourseSettings();
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const verifyUrl = `${baseUrl}/?verify=${encodeURIComponent(cert.certificate_code)}`;
    const pdfBuf = await generateCertificatePdfBuffer(cert, verifyUrl, settings);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${cert.certificate_code}.pdf"`);
    res.send(pdfBuf);
  } catch (err) {
    res.status(500).json({ error: 'PDF generation failed: ' + err.message });
  }
});

// Public verification endpoint (no login required — for QR scans & employers)
router.get('/verify/:code', (req, res) => {
  const code = sanitizeText(req.params.code, 40).toUpperCase();
  const cert = db
    .prepare(
      `SELECT certificate_code, learner_name, course_name, final_score, training_minutes,
              issuing_organization, status, revoke_reason, issued_at, revoked_at
       FROM certificates WHERE UPPER(certificate_code) = ?`
    )
    .get(code);
  if (!cert) {
    return res.status(404).json({ found: false, error: 'Certificate ID not found in official registry.' });
  }
  const settings = getCourseSettings();
  res.json({
    found: true,
    certificate: cert,
    signatory_name: settings.signatory_name,
    signatory_title: settings.signatory_title,
  });
});

// Admin: Revoke or restore certificate
router.post('/:code/status', requireAuth, requireAdmin, (req, res) => {
  const code = sanitizeText(req.params.code, 40);
  const status = req.body?.status === 'revoked' ? 'revoked' : 'valid';
  const reason = sanitizeText(req.body?.reason || '', 250);
  const cert = db.prepare('SELECT * FROM certificates WHERE certificate_code = ?').get(code);
  if (!cert) return res.status(404).json({ error: 'Certificate not found.' });

  db.prepare('UPDATE certificates SET status = ?, revoke_reason = ?, revoked_at = ? WHERE certificate_code = ?').run(
    status,
    status === 'revoked' ? reason || 'Revoked by training administrator' : '',
    status === 'revoked' ? new Date().toISOString() : null,
    code
  );
  logAudit(req.user.id, `certificate_${status}`, 'certificate', code, { reason });
  const updated = db.prepare('SELECT * FROM certificates WHERE certificate_code = ?').get(code);
  res.json({ ok: true, certificate: updated });
});

export default router;
