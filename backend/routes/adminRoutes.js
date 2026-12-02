import crypto from 'node:crypto';
import express from 'express';
import { db, logAudit } from '../config/db.js';
import { requireAdmin, requireAuth, sanitizeText } from '../middleware/auth.js';
import { computeLearnerSummary, getCourseSettings } from '../services/eligibility.js';
import { getXapiConfig } from '../xapi/xapiService.js';

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', (req, res) => {
  const learners = db
    .prepare(`SELECT id, full_name, email, employee_id, site_name, registration_uuid, created_at, last_login_at FROM users WHERE role = 'learner' ORDER BY created_at DESC`)
    .all();

  const learnerReports = learners.map((u) => {
    const s = computeLearnerSummary(u.id);
    return {
      ...u,
      overallPercent: s.overallPercent,
      completedModules: s.completedModules,
      pendingModules: s.pendingModules,
      learningMinutes: s.totalLearningMinutes,
      lastAccessedModule: s.lastAccessedModule,
      finalBestScore: s.finalExam.bestScore,
      finalAttemptsUsed: s.finalExam.attemptsUsed,
      finalExamPassed: s.finalExam.passed,
      practicalCompleted: s.practical.completedCount,
      safetyGatePassed: s.practical.safetyGatePassed,
      eligibleForCertificate: s.eligibleForCertificate,
      certificate: s.certificate,
    };
  });

  const certificates = db.prepare('SELECT * FROM certificates ORDER BY issued_at DESC').all();
  const recentAttempts = db
    .prepare(
      `SELECT a.*, u.full_name, u.email FROM assessment_attempts a
       JOIN users u ON u.id = a.user_id ORDER BY a.created_at DESC LIMIT 60`
    )
    .all();

  const xapiCounts = db
    .prepare('SELECT delivery_status, COUNT(*) AS cnt FROM xapi_statements GROUP BY delivery_status')
    .all();
  const xapiStats = { stored_local: 0, sent: 0, queued: 0, failed: 0 };
  for (const row of xapiCounts) xapiStats[row.delivery_status] = row.cnt;

  const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 40').all();

  // Module completion distribution for chart
  const moduleStats = [];
  for (let m = 1; m <= 10; m++) {
    const comp = db
      .prepare('SELECT COUNT(*) AS cnt FROM learner_progress WHERE module_id = ? AND module_completed = 1')
      .get(m).cnt;
    const avgRow = db
      .prepare(
        `SELECT AVG(percentage) AS avg_score FROM assessment_attempts WHERE assessment_type = 'module_quiz' AND module_id = ?`
      )
      .get(m);
    moduleStats.push({
      module: `M${String(m).padStart(2, '0')}`,
      completedLearners: comp,
      avgQuizScore: avgRow?.avg_score ? Number(avgRow.avg_score.toFixed(1)) : 0,
    });
  }

  const certifiedCount = certificates.filter((c) => c.status === 'valid').length;
  const failedLearners = learnerReports.filter(
    (l) => (l.finalAttemptsUsed > 0 && !l.finalExamPassed) || !l.safetyGatePassed
  );

  res.json({
    metrics: {
      totalLearners: learners.length,
      certifiedCount,
      failedLearnersCount: failedLearners.length,
      avgCompletion:
        learnerReports.length > 0
          ? Math.round(learnerReports.reduce((acc, l) => acc + l.overallPercent, 0) / learnerReports.length)
          : 0,
      totalAttempts: recentAttempts.length,
    },
    settings: getCourseSettings(),
    xapiConfig: getXapiConfig(false),
    xapiStats,
    moduleStats,
    learners: learnerReports,
    certificates,
    recentAttempts,
    auditLogs,
  });
});

// Update course settings (passing thresholds, max attempts, org/signatory)
router.put('/settings', (req, res) => {
  const cur = getCourseSettings();
  const modulePass = Math.max(50, Math.min(100, Number(req.body?.module_pass_threshold ?? cur.module_pass_threshold)));
  const finalPass = Math.max(50, Math.min(100, Number(req.body?.final_exam_pass_threshold ?? cur.final_exam_pass_threshold)));
  const maxAttempts = Math.max(1, Math.min(10, Number(req.body?.final_exam_max_attempts ?? cur.final_exam_max_attempts)));
  const requireSafety = req.body?.require_safety_checkpoints !== false ? 1 : 0;
  const org = sanitizeText(req.body?.issuing_organization || cur.issuing_organization, 180);
  const sigName = sanitizeText(req.body?.signatory_name || cur.signatory_name, 140);
  const sigTitle = sanitizeText(req.body?.signatory_title || cur.signatory_title, 140);

  db.prepare(
    `UPDATE course_settings
     SET module_pass_threshold = ?, final_exam_pass_threshold = ?, final_exam_max_attempts = ?,
         require_safety_checkpoints = ?, issuing_organization = ?, signatory_name = ?, signatory_title = ?, updated_at = ?
     WHERE id = 1`
  ).run(modulePass, finalPass, maxAttempts, requireSafety, org, sigName, sigTitle, new Date().toISOString());

  logAudit(req.user.id, 'course_settings_updated', 'course_settings', '1', { modulePass, finalPass, maxAttempts });
  res.json({ ok: true, settings: getCourseSettings() });
});

// Reset final exam attempts for a specific learner
router.post('/learners/:userId/reset-attempts', (req, res) => {
  const userId = sanitizeText(req.params.userId, 64);
  db.prepare(`DELETE FROM assessment_attempts WHERE user_id = ? AND assessment_type = 'final_exam'`).run(userId);
  logAudit(req.user.id, 'reset_exam_attempts', 'user', userId, {});
  res.json({ ok: true });
});

// Custom Question Bank Management (CRUD)
router.post('/questions', (req, res) => {
  const scope = req.body?.scope === 'final' ? 'final' : 'module';
  const moduleId = scope === 'module' ? Number(req.body?.module_id || 1) : null;
  const prompt = sanitizeText(req.body?.prompt, 400);
  const options = Array.isArray(req.body?.options) ? req.body.options.map((o) => sanitizeText(o, 200)).filter(Boolean) : [];
  const correctIndex = Number(req.body?.correct_index ?? 0);
  const explanation = sanitizeText(req.body?.explanation || 'Follow standard AMR L1 safety and operating guidelines.', 400);
  const isSafety = req.body?.is_safety_critical ? 1 : 0;

  if (!prompt || options.length < 2 || correctIndex < 0 || correctIndex >= options.length) {
    return res.status(400).json({ error: 'Provide question prompt, at least 2 options, and a valid correct_index.' });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO custom_questions (id, scope, module_id, prompt, options_json, correct_index, explanation, is_safety_critical, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, scope, moduleId, prompt, JSON.stringify(options), correctIndex, explanation, isSafety, now);

  logAudit(req.user.id, 'question_created', 'custom_question', id, { scope, moduleId });
  res.status(201).json({ ok: true, id });
});

router.delete('/questions/:id', (req, res) => {
  const id = sanitizeText(req.params.id, 64);
  db.prepare('DELETE FROM custom_questions WHERE id = ?').run(id);
  logAudit(req.user.id, 'question_deleted', 'custom_question', id, {});
  res.json({ ok: true });
});

// Export learner progress reports as CSV
router.get('/export/csv', (req, res) => {
  const learners = db
    .prepare(`SELECT id, full_name, email, employee_id, site_name, created_at FROM users WHERE role = 'learner' ORDER BY created_at DESC`)
    .all();

  const header = [
    'Full Name',
    'Email',
    'Employee ID',
    'Site',
    'Overall %',
    'Modules Completed',
    'Practical Tasks Passed',
    'Safety Gate Passed',
    'Final Exam Best %',
    'Final Exam Passed',
    'Training Minutes',
    'Certificate ID',
    'Certificate Status',
  ].join(',');

  const lines = learners.map((u) => {
    const s = computeLearnerSummary(u.id);
    const cols = [
      u.full_name,
      u.email,
      u.employee_id || '',
      u.site_name || '',
      s.overallPercent,
      `${s.completedModules}/10`,
      `${s.practical.completedCount}/10`,
      s.practical.safetyGatePassed ? 'YES' : 'NO',
      s.finalExam.bestScore,
      s.finalExam.passed ? 'PASS' : 'PENDING',
      s.totalLearningMinutes,
      s.certificate?.certificate_code || '',
      s.certificate?.status || 'NOT_ISSUED',
    ];
    return cols.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
  });

  const csv = [header, ...lines].join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="amr-l1-learner-report.csv"');
  res.send(csv);
});

export default router;
