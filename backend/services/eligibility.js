/**
 * Single source of truth for Learner Progress & Certification Eligibility.
 * Enforces ALL certification rules on the server:
 *  1. All 10 modules completed (lessons + interactive activity + module quiz passed)
 *  2. Mandatory Module 03 Safety Checkpoint passed
 *  3. All 10 Practical Tasks completed AND 100% of safety-critical practical tasks passed
 *  4. Final Examination passed (>= configurable threshold, default 80%)
 */
import { db } from '../config/db.js';

export const SAFETY_CRITICAL_PRACTICAL_IDS = [
  'prac_2_safety_zones',
  'prac_3_preop_inspection',
  'prac_7_charging_safety',
  'prac_8_estop_troubleshoot',
];

export const ALL_PRACTICAL_IDS = [
  'prac_1_components',
  'prac_2_safety_zones',
  'prac_3_preop_inspection',
  'prac_4_operation_sim',
  'prac_5_navigation_test',
  'prac_6_fleet_dashboard',
  'prac_7_charging_safety',
  'prac_8_estop_troubleshoot',
  'prac_9_maintenance_checklist',
  'prac_10_handover_readiness',
];

export function getCourseSettings() {
  return db.prepare('SELECT * FROM course_settings WHERE id = 1').get();
}

export function computeLearnerSummary(userId) {
  const settings = getCourseSettings();
  const progressRows = db
    .prepare('SELECT * FROM learner_progress WHERE user_id = ? ORDER BY module_id ASC')
    .all(userId);

  const progressMap = {};
  for (const r of progressRows) {
    progressMap[r.module_id] = {
      ...r,
      completed_lessons: JSON.parse(r.completed_lessons || '[]'),
      activity_completed: Boolean(r.activity_completed),
      knowledge_check_passed: Boolean(r.knowledge_check_passed),
      safety_checkpoint_passed: Boolean(r.safety_checkpoint_passed),
      module_quiz_passed: Boolean(r.module_quiz_passed),
      module_completed: Boolean(r.module_completed),
    };
  }

  let completedModules = 0;
  let totalSeconds = 0;
  let lastAccessedModule = 1;
  let latestUpdate = '';

  for (let m = 1; m <= 10; m++) {
    const p = progressMap[m];
    if (p) {
      if (p.module_completed) completedModules++;
      totalSeconds += Number(p.learning_seconds || 0);
      if (p.updated_at && p.updated_at > latestUpdate) {
        latestUpdate = p.updated_at;
        lastAccessedModule = m;
      }
    }
  }

  const finalAttempts = db
    .prepare(
      `SELECT * FROM assessment_attempts WHERE user_id = ? AND assessment_type = 'final_exam' ORDER BY attempt_number ASC`
    )
    .all(userId);

  const moduleAttempts = db
    .prepare(
      `SELECT * FROM assessment_attempts WHERE user_id = ? AND assessment_type = 'module_quiz' ORDER BY created_at DESC`
    )
    .all(userId);

  const practicalRows = db
    .prepare('SELECT * FROM practical_tasks_progress WHERE user_id = ?')
    .all(userId);
  const practicalMap = {};
  for (const pr of practicalRows) {
    practicalMap[pr.task_id] = {
      ...pr,
      is_safety_critical: Boolean(pr.is_safety_critical),
      passed: Boolean(pr.passed),
      details: JSON.parse(pr.details_json || '{}'),
    };
  }

  const practicalCompletedCount = ALL_PRACTICAL_IDS.filter((id) => practicalMap[id]?.passed).length;
  const failedSafetyTasks = SAFETY_CRITICAL_PRACTICAL_IDS.filter(
    (id) => !practicalMap[id] || !practicalMap[id].passed
  );
  const allPracticalPassed = practicalCompletedCount === ALL_PRACTICAL_IDS.length && failedSafetyTasks.length === 0;

  const safetyCheckpointPassed = Boolean(progressMap[3]?.safety_checkpoint_passed);
  const bestFinalScore = finalAttempts.reduce((mx, a) => Math.max(mx, Number(a.percentage || 0)), 0);
  const finalExamPassed = finalAttempts.some(
    (a) => Boolean(a.passed) && Number(a.percentage) >= Number(settings.final_exam_pass_threshold)
  );
  const attemptsUsed = finalAttempts.length;
  const attemptsRemaining = Math.max(0, Number(settings.final_exam_max_attempts) - attemptsUsed);

  const allModulesPassed = completedModules === 10;
  const safetyGatePassed =
    (!settings.require_safety_checkpoints || safetyCheckpointPassed) && failedSafetyTasks.length === 0;

  const eligibleForCertificate = allModulesPassed && finalExamPassed && allPracticalPassed && safetyGatePassed;

  const existingCert = db
    .prepare('SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC LIMIT 1')
    .get(userId);

  // Overall progress percentage: 70% from 10 modules + 15% from 10 practical tasks + 15% from final exam
  const overallPercent = Math.min(
    100,
    Math.round(
      (completedModules / 10) * 70 +
        (practicalCompletedCount / ALL_PRACTICAL_IDS.length) * 15 +
        (finalExamPassed ? 15 : 0)
    )
  );

  return {
    settings,
    overallPercent,
    completedModules,
    pendingModules: 10 - completedModules,
    totalLearningSeconds: totalSeconds,
    totalLearningMinutes: Math.round(totalSeconds / 60),
    lastAccessedModule,
    modules: progressMap,
    moduleAttempts: moduleAttempts.slice(0, 30),
    finalExam: {
      attemptsUsed,
      maxAttempts: Number(settings.final_exam_max_attempts),
      attemptsRemaining,
      passThreshold: Number(settings.final_exam_pass_threshold),
      bestScore: Number(bestFinalScore.toFixed(1)),
      passed: finalExamPassed,
      history: finalAttempts.map((a) => ({
        ...a,
        passed: Boolean(a.passed),
        safety_gate_passed: Boolean(a.safety_gate_passed),
      })),
    },
    practical: {
      totalTasks: ALL_PRACTICAL_IDS.length,
      completedCount: practicalCompletedCount,
      allPassed: allPracticalPassed,
      safetyCriticalIds: SAFETY_CRITICAL_PRACTICAL_IDS,
      failedSafetyTasks,
      safetyGatePassed,
      tasks: practicalMap,
    },
    safetyCheckpointPassed,
    eligibleForCertificate,
    certificate: existingCert || null,
  };
}
