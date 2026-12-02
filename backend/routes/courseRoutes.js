import crypto from 'node:crypto';
import express from 'express';
import { db } from '../config/db.js';
import { requireAuth, sanitizeText } from '../middleware/auth.js';
import { computeLearnerSummary } from '../services/eligibility.js';
import { ACTIVITY_TYPES, recordAndSendStatement } from '../xapi/xapiService.js';

const router = express.Router();

function ensureModuleRow(userId, moduleId) {
  let row = db
    .prepare('SELECT * FROM learner_progress WHERE user_id = ? AND module_id = ?')
    .get(userId, moduleId);
  if (!row) {
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO learner_progress (
        id, user_id, module_id, completed_lessons, activity_completed, activity_score,
        knowledge_check_passed, safety_checkpoint_passed, module_quiz_passed,
        module_quiz_best_score, module_completed, learning_seconds, last_lesson_id, updated_at
      ) VALUES (?, ?, ?, '[]', 0, 0, 0, 0, 0, 0, 0, 0, '', ?)`
    ).run(crypto.randomUUID(), userId, moduleId, now);
    row = db
      .prepare('SELECT * FROM learner_progress WHERE user_id = ? AND module_id = ?')
      .get(userId, moduleId);
  }
  return row;
}

function recomputeModuleComplete(userId, moduleId, totalLessonsInModule) {
  const row = ensureModuleRow(userId, moduleId);
  const completedLessons = JSON.parse(row.completed_lessons || '[]');
  const lessonsDone = totalLessonsInModule ? completedLessons.length >= totalLessonsInModule : completedLessons.length >= 1;
  const safetyOk = moduleId === 3 ? Boolean(row.safety_checkpoint_passed) : true;
  const isComplete =
    lessonsDone &&
    Boolean(row.activity_completed) &&
    Boolean(row.module_quiz_passed) &&
    safetyOk;

  db.prepare('UPDATE learner_progress SET module_completed = ?, updated_at = ? WHERE user_id = ? AND module_id = ?').run(
    isComplete ? 1 : 0,
    new Date().toISOString(),
    userId,
    moduleId
  );
  return isComplete;
}

router.get('/summary', requireAuth, (req, res) => {
  res.json(computeLearnerSummary(req.user.id));
});

router.post('/module/:moduleId/launch', requireAuth, async (req, res) => {
  const moduleId = Number(req.params.moduleId);
  if (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 10) {
    return res.status(400).json({ error: 'Invalid module ID (must be 1–10).' });
  }
  ensureModuleRow(req.user.id, moduleId);
  db.prepare('UPDATE learner_progress SET updated_at = ? WHERE user_id = ? AND module_id = ?').run(
    new Date().toISOString(),
    req.user.id,
    moduleId
  );
  const title = sanitizeText(req.body?.moduleTitle || `Module ${String(moduleId).padStart(2, '0')}`, 140);
  const xapi = await recordAndSendStatement(req.user, {
    verbKey: 'experienced',
    objectId: `modules/module-${String(moduleId).padStart(2, '0')}`,
    objectName: title,
    objectDescription: `Learner launched ${title}`,
    objectType: ACTIVITY_TYPES.module,
  }).catch(() => null);

  res.json({ ok: true, summary: computeLearnerSummary(req.user.id), xapi });
});

router.post('/module/:moduleId/lesson', requireAuth, async (req, res) => {
  const moduleId = Number(req.params.moduleId);
  const lessonId = sanitizeText(req.body?.lessonId, 64);
  const lessonTitle = sanitizeText(req.body?.lessonTitle || lessonId, 160);
  const action = req.body?.action === 'started' ? 'started' : 'completed';
  const totalLessons = Number(req.body?.totalLessons || 0);
  const spentSeconds = Math.max(0, Math.min(3600, Number(req.body?.spentSeconds || 30)));

  if (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 10 || !lessonId) {
    return res.status(400).json({ error: 'Valid moduleId and lessonId are required.' });
  }

  const row = ensureModuleRow(req.user.id, moduleId);
  const lessons = new Set(JSON.parse(row.completed_lessons || '[]'));
  if (action === 'completed') {
    lessons.add(lessonId);
  }
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE learner_progress
     SET completed_lessons = ?, last_lesson_id = ?, learning_seconds = learning_seconds + ?, updated_at = ?
     WHERE user_id = ? AND module_id = ?`
  ).run(JSON.stringify([...lessons]), lessonId, spentSeconds, now, req.user.id, moduleId);

  recomputeModuleComplete(req.user.id, moduleId, totalLessons);

  const xapi = await recordAndSendStatement(req.user, {
    verbKey: action === 'started' ? 'experienced' : 'completed',
    objectId: `modules/module-${String(moduleId).padStart(2, '0')}/lessons/${lessonId}`,
    objectName: lessonTitle,
    objectDescription: `Lesson ${action} in Module ${moduleId}`,
    objectType: ACTIVITY_TYPES.lesson,
    parentActivityId: `modules/module-${String(moduleId).padStart(2, '0')}`,
    parentActivityName: `Module ${String(moduleId).padStart(2, '0')}`,
    result: action === 'completed' ? { completion: true, durationSeconds: spentSeconds } : undefined,
  }).catch(() => null);

  res.json({ ok: true, summary: computeLearnerSummary(req.user.id), xapi });
});

router.post('/module/:moduleId/activity', requireAuth, async (req, res) => {
  const moduleId = Number(req.params.moduleId);
  const activityName = sanitizeText(req.body?.activityName || `Module ${moduleId} Interactive Lab`, 140);
  const score = Math.max(0, Math.min(100, Number(req.body?.score ?? 100)));
  const passed = Boolean(req.body?.passed ?? score >= 70);
  const totalLessons = Number(req.body?.totalLessons || 0);
  const safetyCheckpoint = Boolean(req.body?.safetyCheckpoint);

  if (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 10) {
    return res.status(400).json({ error: 'Invalid moduleId.' });
  }

  const row = ensureModuleRow(req.user.id, moduleId);
  const now = new Date().toISOString();
  const nextSafety = safetyCheckpoint && passed ? 1 : row.safety_checkpoint_passed;

  db.prepare(
    `UPDATE learner_progress
     SET activity_completed = CASE WHEN ? = 1 THEN 1 ELSE activity_completed END,
         activity_score = MAX(activity_score, ?),
         safety_checkpoint_passed = ?,
         learning_seconds = learning_seconds + 45,
         updated_at = ?
     WHERE user_id = ? AND module_id = ?`
  ).run(passed ? 1 : 0, score, nextSafety, now, req.user.id, moduleId);

  recomputeModuleComplete(req.user.id, moduleId, totalLessons);

  const xapi = await recordAndSendStatement(req.user, {
    verbKey: passed ? 'completed' : 'attempted',
    objectId: `modules/module-${String(moduleId).padStart(2, '0')}/activity`,
    objectName: activityName,
    objectDescription: `Interactive lab activity in Module ${moduleId}`,
    objectType: ACTIVITY_TYPES.simulation,
    parentActivityId: `modules/module-${String(moduleId).padStart(2, '0')}`,
    result: {
      completion: passed,
      success: passed,
      score: { raw: Math.round(score), min: 0, max: 100 },
      durationSeconds: 45,
    },
  }).catch(() => null);

  res.json({ ok: true, summary: computeLearnerSummary(req.user.id), xapi });
});

router.post('/module/:moduleId/knowledge-check', requireAuth, async (req, res) => {
  const moduleId = Number(req.params.moduleId);
  const passed = Boolean(req.body?.passed);
  const score = Math.max(0, Math.min(100, Number(req.body?.score ?? (passed ? 100 : 0))));
  if (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 10) {
    return res.status(400).json({ error: 'Invalid moduleId.' });
  }
  ensureModuleRow(req.user.id, moduleId);
  db.prepare(
    `UPDATE learner_progress
     SET knowledge_check_passed = CASE WHEN ? = 1 THEN 1 ELSE knowledge_check_passed END,
         safety_checkpoint_passed = CASE WHEN ? = 3 AND ? = 1 THEN 1 ELSE safety_checkpoint_passed END,
         updated_at = ?
     WHERE user_id = ? AND module_id = ?`
  ).run(passed ? 1 : 0, moduleId, passed ? 1 : 0, new Date().toISOString(), req.user.id, moduleId);

  const xapi = await recordAndSendStatement(req.user, {
    verbKey: 'answered',
    objectId: `modules/module-${String(moduleId).padStart(2, '0')}/knowledge-check`,
    objectName: `Module ${String(moduleId).padStart(2, '0')} Knowledge Check`,
    objectType: ACTIVITY_TYPES.interaction,
    parentActivityId: `modules/module-${String(moduleId).padStart(2, '0')}`,
    result: {
      completion: true,
      success: passed,
      score: { raw: Math.round(score), min: 0, max: 100 },
    },
  }).catch(() => null);

  res.json({ ok: true, summary: computeLearnerSummary(req.user.id), xapi });
});

router.post('/heartbeat', requireAuth, (req, res) => {
  const moduleId = Number(req.body?.moduleId || 1);
  const seconds = Math.max(1, Math.min(300, Number(req.body?.seconds || 30)));
  if (moduleId >= 1 && moduleId <= 10) {
    ensureModuleRow(req.user.id, moduleId);
    db.prepare(
      'UPDATE learner_progress SET learning_seconds = learning_seconds + ?, updated_at = ? WHERE user_id = ? AND module_id = ?'
    ).run(seconds, new Date().toISOString(), req.user.id, moduleId);
  }
  res.json({ ok: true });
});

export default router;
