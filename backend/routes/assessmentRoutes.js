import crypto from 'node:crypto';
import express from 'express';
import { db } from '../config/db.js';
import { requireAuth, sanitizeText } from '../middleware/auth.js';
import {
  ALL_PRACTICAL_IDS,
  SAFETY_CRITICAL_PRACTICAL_IDS,
  computeLearnerSummary,
  getCourseSettings,
} from '../services/eligibility.js';
import { ACTIVITY_TYPES, recordAndSendStatement } from '../xapi/xapiService.js';

const router = express.Router();

// Get custom admin-added questions for module or final exam
router.get('/custom-questions', requireAuth, (req, res) => {
  const scope = req.query.scope;
  const moduleId = req.query.moduleId ? Number(req.query.moduleId) : null;
  let rows;
  if (scope === 'module' && moduleId) {
    rows = db
      .prepare('SELECT * FROM custom_questions WHERE scope = ? AND module_id = ? ORDER BY created_at ASC')
      .all('module', moduleId);
  } else if (scope === 'final') {
    rows = db.prepare('SELECT * FROM custom_questions WHERE scope = ? ORDER BY created_at ASC').all('final');
  } else {
    rows = db.prepare('SELECT * FROM custom_questions ORDER BY created_at DESC').all();
  }
  res.json({
    questions: rows.map((r) => ({
      ...r,
      options: JSON.parse(r.options_json || '[]'),
      is_safety_critical: Boolean(r.is_safety_critical),
    })),
  });
});

// Submit a Module Quiz (5-10 questions)
router.post('/module/:moduleId/submit', requireAuth, async (req, res) => {
  const moduleId = Number(req.params.moduleId);
  if (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 10) {
    return res.status(400).json({ error: 'Invalid moduleId.' });
  }
  const settings = getCourseSettings();
  const rawScore = Math.max(0, Number(req.body?.rawScore ?? 0));
  const maxScore = Math.max(1, Number(req.body?.maxScore ?? 5));
  const durationSeconds = Math.max(1, Number(req.body?.durationSeconds ?? 60));
  const totalLessons = Number(req.body?.totalLessons ?? 0);
  const answers = req.body?.answers || {};

  const percentage = Number(((rawScore / maxScore) * 100).toFixed(1));
  const passed = percentage >= Number(settings.module_pass_threshold);

  const prevCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM assessment_attempts WHERE user_id = ? AND assessment_type = 'module_quiz' AND module_id = ?`
    )
    .get(req.user.id, moduleId).cnt;

  const attemptId = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO assessment_attempts (
      id, user_id, assessment_type, module_id, attempt_number, raw_score, max_score,
      percentage, passed, safety_gate_passed, duration_seconds, answers_json, created_at
    ) VALUES (?, ?, 'module_quiz', ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
  ).run(
    attemptId,
    req.user.id,
    moduleId,
    prevCount + 1,
    rawScore,
    maxScore,
    percentage,
    passed ? 1 : 0,
    durationSeconds,
    JSON.stringify(answers),
    now
  );

  // Ensure module progress row exists
  const existing = db
    .prepare('SELECT * FROM learner_progress WHERE user_id = ? AND module_id = ?')
    .get(req.user.id, moduleId);
  if (!existing) {
    db.prepare(
      `INSERT INTO learner_progress (
        id, user_id, module_id, completed_lessons, activity_completed, activity_score,
        knowledge_check_passed, safety_checkpoint_passed, module_quiz_passed,
        module_quiz_best_score, module_completed, learning_seconds, last_lesson_id, updated_at
      ) VALUES (?, ?, ?, '[]', 0, 0, 0, 0, ?, ?, 0, ?, '', ?)`
    ).run(crypto.randomUUID(), req.user.id, moduleId, passed ? 1 : 0, percentage, durationSeconds, now);
  } else {
    const newPassed = passed || Boolean(existing.module_quiz_passed);
    const bestScore = Math.max(Number(existing.module_quiz_best_score || 0), percentage);
    const safetyPassed = moduleId === 3 ? Boolean(existing.safety_checkpoint_passed || passed) : Boolean(existing.safety_checkpoint_passed);
    const completedLessons = JSON.parse(existing.completed_lessons || '[]');
    const lessonsDone = totalLessons > 0 ? completedLessons.length >= totalLessons : completedLessons.length >= 1;
    const modComplete = lessonsDone && Boolean(existing.activity_completed) && newPassed && (moduleId !== 3 || safetyPassed);

    db.prepare(
      `UPDATE learner_progress
       SET module_quiz_passed = ?, module_quiz_best_score = ?, safety_checkpoint_passed = ?,
           module_completed = ?, learning_seconds = learning_seconds + ?, updated_at = ?
       WHERE user_id = ? AND module_id = ?`
    ).run(newPassed ? 1 : 0, bestScore, safetyPassed ? 1 : 0, modComplete ? 1 : 0, durationSeconds, now, req.user.id, moduleId);
  }

  const xapi = await recordAndSendStatement(req.user, {
    verbKey: passed ? 'passed' : 'failed',
    objectId: `modules/module-${String(moduleId).padStart(2, '0')}/assessment`,
    objectName: `Module ${String(moduleId).padStart(2, '0')} Assessment`,
    objectDescription: `Module ${moduleId} quiz attempt #${prevCount + 1}`,
    objectType: ACTIVITY_TYPES.assessment,
    parentActivityId: `modules/module-${String(moduleId).padStart(2, '0')}`,
    result: {
      completion: true,
      success: passed,
      score: { raw: rawScore, min: 0, max: maxScore },
      durationSeconds,
    },
  }).catch(() => null);

  res.json({
    attempt: {
      id: attemptId,
      attemptNumber: prevCount + 1,
      rawScore,
      maxScore,
      percentage,
      passed,
      threshold: Number(settings.module_pass_threshold),
    },
    summary: computeLearnerSummary(req.user.id),
    xapi,
  });
});

// Submit a Practical Assessment Task (10 tasks; safety-critical tasks are mandatory pass)
router.post('/practical/:taskId', requireAuth, async (req, res) => {
  const taskId = sanitizeText(req.params.taskId, 64);
  if (!ALL_PRACTICAL_IDS.includes(taskId)) {
    return res.status(400).json({ error: 'Unknown practical task ID.' });
  }
  const isSafetyCritical = SAFETY_CRITICAL_PRACTICAL_IDS.includes(taskId);
  const passed = Boolean(req.body?.passed);
  const score = Math.max(0, Math.min(100, Number(req.body?.score ?? (passed ? 100 : 0))));
  const taskName = sanitizeText(req.body?.taskName || taskId, 140);
  const details = req.body?.details || {};
  const now = new Date().toISOString();

  const existing = db
    .prepare('SELECT id FROM practical_tasks_progress WHERE user_id = ? AND task_id = ?')
    .get(req.user.id, taskId);

  if (existing) {
    db.prepare(
      `UPDATE practical_tasks_progress
       SET is_safety_critical = ?, passed = ?, score = ?, details_json = ?, completed_at = ?
       WHERE user_id = ? AND task_id = ?`
    ).run(isSafetyCritical ? 1 : 0, passed ? 1 : 0, score, JSON.stringify(details), now, req.user.id, taskId);
  } else {
    db.prepare(
      `INSERT INTO practical_tasks_progress (id, user_id, task_id, is_safety_critical, passed, score, details_json, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(crypto.randomUUID(), req.user.id, taskId, isSafetyCritical ? 1 : 0, passed ? 1 : 0, score, JSON.stringify(details), now);
  }

  // Also record in assessment_attempts audit trail
  db.prepare(
    `INSERT INTO assessment_attempts (
      id, user_id, assessment_type, module_id, attempt_number, raw_score, max_score,
      percentage, passed, safety_gate_passed, duration_seconds, answers_json, created_at
    ) VALUES (?, ?, 'practical', 10, 1, ?, 100, ?, ?, ?, 30, ?, ?)`
  ).run(
    crypto.randomUUID(),
    req.user.id,
    Math.round(score),
    score,
    passed ? 1 : 0,
    isSafetyCritical ? (passed ? 1 : 0) : 1,
    JSON.stringify({ taskId, ...details }),
    now
  );

  // If Module 10 practicals all pass, mark Module 10 activity completed
  const summaryAfter = computeLearnerSummary(req.user.id);
  if (summaryAfter.practical.allPassed) {
    const mod10 = db
      .prepare('SELECT id FROM learner_progress WHERE user_id = ? AND module_id = 10')
      .get(req.user.id);
    if (mod10) {
      db.prepare('UPDATE learner_progress SET activity_completed = 1, activity_score = 100, updated_at = ? WHERE user_id = ? AND module_id = 10').run(now, req.user.id);
    }
  }

  const xapi = await recordAndSendStatement(req.user, {
    verbKey: passed ? 'completed' : 'failed',
    objectId: `practical/${taskId}`,
    objectName: taskName,
    objectDescription: isSafetyCritical ? 'Mandatory Safety-Critical Practical Task' : 'Practical Competency Task',
    objectType: ACTIVITY_TYPES.simulation,
    parentActivityId: 'modules/module-10',
    result: {
      completion: passed,
      success: passed,
      score: { raw: Math.round(score), min: 0, max: 100 },
    },
    extensions: {
      'https://training.greyorange-amr.local/xapi/extensions/safety-critical': isSafetyCritical,
    },
  }).catch(() => null);

  res.json({
    ok: true,
    taskId,
    isSafetyCritical,
    passed,
    summary: computeLearnerSummary(req.user.id),
    xapi,
  });
});

// Submit 30-Question Final Certification Examination (max attempts enforced server-side)
router.post('/final-exam/submit', requireAuth, async (req, res) => {
  const settings = getCourseSettings();
  const prevAttempts = db
    .prepare(`SELECT COUNT(*) AS cnt FROM assessment_attempts WHERE user_id = ? AND assessment_type = 'final_exam'`)
    .get(req.user.id).cnt;

  if (prevAttempts >= Number(settings.final_exam_max_attempts)) {
    return res.status(403).json({
      error: `Maximum final exam attempts (${settings.final_exam_max_attempts}) reached. Contact your administrator to reset attempts.`,
    });
  }

  const rawScore = Math.max(0, Number(req.body?.rawScore ?? 0));
  const maxScore = Math.max(1, Number(req.body?.maxScore ?? 30));
  const durationSeconds = Math.max(1, Number(req.body?.durationSeconds ?? 180));
  const answers = req.body?.answers || {};

  const percentage = Number(((rawScore / maxScore) * 100).toFixed(1));
  const preSummary = computeLearnerSummary(req.user.id);
  const safetyGatePassed = preSummary.practical.safetyGatePassed;
  const scorePassed = percentage >= Number(settings.final_exam_pass_threshold);
  const passed = scorePassed && safetyGatePassed;

  const attemptId = crypto.randomUUID();
  const attemptNumber = prevAttempts + 1;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO assessment_attempts (
      id, user_id, assessment_type, module_id, attempt_number, raw_score, max_score,
      percentage, passed, safety_gate_passed, duration_seconds, answers_json, created_at
    ) VALUES (?, ?, 'final_exam', 10, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    attemptId,
    req.user.id,
    attemptNumber,
    rawScore,
    maxScore,
    percentage,
    passed ? 1 : 0,
    safetyGatePassed ? 1 : 0,
    durationSeconds,
    JSON.stringify(answers),
    now
  );

  // Update Module 10 quiz status if final exam passed
  if (passed) {
    const mod10 = db.prepare('SELECT * FROM learner_progress WHERE user_id = ? AND module_id = 10').get(req.user.id);
    if (!mod10) {
      db.prepare(
        `INSERT INTO learner_progress (
          id, user_id, module_id, completed_lessons, activity_completed, activity_score,
          knowledge_check_passed, safety_checkpoint_passed, module_quiz_passed,
          module_quiz_best_score, module_completed, learning_seconds, last_lesson_id, updated_at
        ) VALUES (?, ?, 10, '["m10-l1"]', 1, 100, 1, 1, 1, ?, 1, ?, 'm10-l1', ?)`
      ).run(crypto.randomUUID(), req.user.id, percentage, durationSeconds, now);
    } else {
      db.prepare(
        `UPDATE learner_progress
         SET module_quiz_passed = 1, module_quiz_best_score = MAX(module_quiz_best_score, ?),
             module_completed = CASE WHEN activity_completed = 1 THEN 1 ELSE module_completed END,
             learning_seconds = learning_seconds + ?, updated_at = ?
         WHERE user_id = ? AND module_id = 10`
      ).run(percentage, durationSeconds, now, req.user.id);
    }
  }

  const xapi = await recordAndSendStatement(req.user, {
    verbKey: passed ? 'passed' : 'failed',
    objectId: 'assessments/final-certification-exam',
    objectName: 'AMR L1 Final Certification Examination',
    objectDescription: `30-question randomized final examination (Attempt ${attemptNumber})`,
    objectType: ACTIVITY_TYPES.assessment,
    result: {
      completion: true,
      success: passed,
      score: { raw: rawScore, min: 0, max: maxScore },
      durationSeconds,
    },
  }).catch(() => null);

  const postSummary = computeLearnerSummary(req.user.id);

  // If course is now fully completed & passed, also emit Course Completed & Passed statements
  if (postSummary.eligibleForCertificate) {
    await recordAndSendStatement(req.user, {
      verbKey: 'completed',
      objectId: '',
      objectName: 'AMR L1 Operator Certification',
      objectDescription: 'Learner completed all 10 modules, safety checks, practical tasks, and final examination.',
      objectType: ACTIVITY_TYPES.course,
      result: {
        completion: true,
        success: true,
        score: { raw: Math.round(percentage), min: 0, max: 100 },
        durationSeconds: postSummary.totalLearningSeconds,
      },
    }).catch(() => {});

    await recordAndSendStatement(req.user, {
      verbKey: 'passed',
      objectId: '',
      objectName: 'AMR L1 Operator Certification',
      objectDescription: 'Learner passed AMR L1 Operator Certification.',
      objectType: ACTIVITY_TYPES.course,
      result: {
        completion: true,
        success: true,
        score: { raw: Math.round(percentage), min: 0, max: 100 },
      },
    }).catch(() => {});
  }

  res.json({
    attempt: {
      id: attemptId,
      attemptNumber,
      rawScore,
      maxScore,
      percentage,
      scorePassed,
      safetyGatePassed,
      passed,
      threshold: Number(settings.final_exam_pass_threshold),
    },
    summary: postSummary,
    xapi,
  });
});

export default router;
