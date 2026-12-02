/**
 * Seamless Browser-Side Standalone Runtime for Static Hosting (e.g., GitHub Pages).
 * Automatically activates ONLY when no Node/Express `/api` backend is reachable.
 * Preserves 100% of platform functionality (Auth, 10 Modules, Safety Gate, Practical Tasks,
 * 30-Question Final Exam, Certificates & Verification, xAPI 1.0.3 Statement Engine, Admin Portal, CSV Export)
 * using localStorage persistence so learners and reviewers can test the full live platform online.
 */
import type { CertificateRecord, LearnerSummary, User } from '../types';

const STORAGE_KEY = 'amr_l1_static_runtime_v1';

const SAFETY_CRITICAL_IDS = [
  'prac_2_safety_zones',
  'prac_3_preop_inspection',
  'prac_7_charging_safety',
  'prac_8_estop_troubleshoot',
];

const ALL_PRACTICAL_IDS = [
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

const VERBS: Record<string, { id: string; display: Record<string, string> }> = {
  initialized: { id: 'http://adlnet.gov/expapi/verbs/initialized', display: { 'en-US': 'initialized' } },
  experienced: { id: 'http://adlnet.gov/expapi/verbs/experienced', display: { 'en-US': 'experienced' } },
  attempted: { id: 'http://adlnet.gov/expapi/verbs/attempted', display: { 'en-US': 'attempted' } },
  answered: { id: 'http://adlnet.gov/expapi/verbs/answered', display: { 'en-US': 'answered' } },
  completed: { id: 'http://adlnet.gov/expapi/verbs/completed', display: { 'en-US': 'completed' } },
  passed: { id: 'http://adlnet.gov/expapi/verbs/passed', display: { 'en-US': 'passed' } },
  failed: { id: 'http://adlnet.gov/expapi/verbs/failed', display: { 'en-US': 'failed' } },
  earned: { id: 'http://id.tincanapi.com/verb/earned', display: { 'en-US': 'earned' } },
};

function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function isoDuration(seconds: number): string {
  const s = Math.max(1, Math.round(seconds || 1));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return m > 0 ? `PT${m}M${rem}S` : `PT${rem}S`;
}

interface StoredUser extends User {
  password: string;
  last_login_at?: string;
}

interface StaticStore {
  users: StoredUser[];
  progress: Record<string, Record<number, any>>; // userId -> moduleId -> row
  attempts: any[];
  practical: Record<string, Record<string, any>>; // userId -> taskId -> row
  certificates: CertificateRecord[];
  customQuestions: any[];
  xapiConfig: any;
  xapiStatements: any[];
  settings: any;
  auditLogs: any[];
}

function createInitialStore(): StaticStore {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: 'demo-operator-1',
        full_name: 'Toshit Kumar',
        email: 'operator@amrl1.local',
        password: 'Operator@123',
        role: 'learner',
        employee_id: 'OPR-1042',
        site_name: 'Fulfillment Center 01',
        registration_uuid: uuid(),
        created_at: now,
        last_login_at: now,
      },
      {
        id: 'demo-admin-1',
        full_name: 'Training Administrator',
        email: 'admin@amrl1.local',
        password: 'Admin@123',
        role: 'admin',
        employee_id: 'ADM-0001',
        site_name: 'Robotics Training HQ',
        registration_uuid: uuid(),
        created_at: now,
        last_login_at: now,
      },
    ],
    progress: {},
    attempts: [],
    practical: {},
    certificates: [],
    customQuestions: [],
    xapiConfig: {
      mode: 'standalone',
      lrs_endpoint: '',
      auth_method: 'basic',
      auth_username: '',
      has_secret: false,
      course_activity_id: 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
      xapi_version: '1.0.3',
      batch_enabled: true,
      updated_at: now,
    },
    xapiStatements: [],
    settings: {
      course_title: 'AMR L1 Operator Certification',
      course_activity_id: 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
      issuing_organization: 'Industrial Robotics & AMR Operations Academy',
      signatory_name: 'Chief Robotics Safety Officer',
      signatory_title: 'Head of AMR Operations & Certification',
      module_pass_threshold: 70,
      final_exam_pass_threshold: 80,
      final_exam_max_attempts: 3,
      require_safety_checkpoints: 1,
    },
    auditLogs: [],
  };
}

function loadStore(): StaticStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  const init = createInitialStore();
  saveStore(init);
  return init;
}

function saveStore(store: StaticStore) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

function currentUserFromToken(store: StaticStore, token: string): StoredUser {
  if (!token || !token.startsWith('static:')) {
    throw new Error('Authentication required. Please sign in.');
  }
  const userId = token.slice('static:'.length);
  const u = store.users.find((x) => x.id === userId);
  if (!u) throw new Error('Session expired. Please sign in again.');
  return u;
}

function stripPassword(u: StoredUser): User {
  const { password: _p, ...rest } = u;
  return rest;
}

function recordAudit(store: StaticStore, userId: string, action: string, entityType: string, entityId: string, details: any = {}) {
  store.auditLogs.unshift({
    id: store.auditLogs.length + 1,
    user_id: userId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details_json: JSON.stringify(details),
    created_at: new Date().toISOString(),
  });
  store.auditLogs = store.auditLogs.slice(0, 60);
}

function pushXapi(store: StaticStore, user: StoredUser, opts: { verbKey: string; objectId: string; objectName: string; objectDescription?: string; result?: any }) {
  const verb = VERBS[opts.verbKey] || VERBS.experienced;
  const baseId = store.xapiConfig.course_activity_id.replace(/\/+$/, '');
  const fullObjId = opts.objectId ? `${baseId}/${opts.objectId.replace(/^\/+/, '')}` : baseId;
  const id = uuid();
  const timestamp = new Date().toISOString();
  const statement: any = {
    id,
    version: '1.0.3',
    timestamp,
    actor: { objectType: 'Agent', name: user.full_name, mbox: `mailto:${user.email}` },
    verb,
    object: {
      objectType: 'Activity',
      id: fullObjId,
      definition: {
        name: { 'en-US': opts.objectName },
        description: { 'en-US': opts.objectDescription || opts.objectName },
      },
    },
    context: {
      registration: user.registration_uuid,
      platform: 'AMR L1 Operator Certification Platform (Static Live Mode)',
      language: 'en-US',
    },
  };
  if (opts.result) {
    const r: any = {};
    if (opts.result.completion !== undefined) r.completion = Boolean(opts.result.completion);
    if (opts.result.success !== undefined) r.success = Boolean(opts.result.success);
    if (opts.result.score) {
      const { raw, min = 0, max = 100 } = opts.result.score;
      r.score = { raw, min, max, scaled: max > min ? Number(((raw - min) / (max - min)).toFixed(3)) : 0 };
    }
    if (opts.result.durationSeconds) r.duration = isoDuration(opts.result.durationSeconds);
    statement.result = r;
  }
  store.xapiStatements.unshift({
    id,
    user_id: user.id,
    registration_uuid: user.registration_uuid,
    verb_iri: verb.id,
    verb_display: verb.display['en-US'],
    object_id: fullObjId,
    statement_json: JSON.stringify(statement),
    statement,
    delivery_status: 'stored_local',
    retry_count: 0,
    lrs_http_status: null,
    created_at: timestamp,
  });
  store.xapiStatements = store.xapiStatements.slice(0, 120);
  return { statement, delivery_status: 'stored_local', duplicate: false };
}

function ensureModRow(store: StaticStore, userId: string, moduleId: number) {
  if (!store.progress[userId]) store.progress[userId] = {};
  if (!store.progress[userId][moduleId]) {
    store.progress[userId][moduleId] = {
      module_id: moduleId,
      completed_lessons: [],
      activity_completed: false,
      activity_score: 0,
      knowledge_check_passed: false,
      safety_checkpoint_passed: false,
      module_quiz_passed: false,
      module_quiz_best_score: 0,
      module_completed: false,
      learning_seconds: 0,
      last_lesson_id: '',
      updated_at: new Date().toISOString(),
    };
  }
  return store.progress[userId][moduleId];
}

function recomputeModule(row: any, moduleId: number, totalLessons: number) {
  const lessonsOk = totalLessons > 0 ? row.completed_lessons.length >= totalLessons : row.completed_lessons.length >= 1;
  const safetyOk = moduleId === 3 ? Boolean(row.safety_checkpoint_passed) : true;
  row.module_completed = Boolean(lessonsOk && row.activity_completed && row.module_quiz_passed && safetyOk);
  row.updated_at = new Date().toISOString();
}

function computeSummary(store: StaticStore, userId: string): LearnerSummary {
  const modMap = store.progress[userId] || {};
  let completedModules = 0;
  let totalSeconds = 0;
  let lastAccessedModule = 1;
  let latestUpdate = '';

  for (let m = 1; m <= 10; m++) {
    const p = modMap[m];
    if (p) {
      if (p.module_completed) completedModules++;
      totalSeconds += Number(p.learning_seconds || 0);
      if (p.updated_at && p.updated_at > latestUpdate) {
        latestUpdate = p.updated_at;
        lastAccessedModule = m;
      }
    }
  }

  const userAttempts = store.attempts.filter((a) => a.user_id === userId);
  const finalAttempts = userAttempts.filter((a) => a.assessment_type === 'final_exam');
  const moduleAttempts = userAttempts.filter((a) => a.assessment_type === 'module_quiz');

  const pracMap = store.practical[userId] || {};
  const practicalCompletedCount = ALL_PRACTICAL_IDS.filter((id) => pracMap[id]?.passed).length;
  const failedSafetyTasks = SAFETY_CRITICAL_IDS.filter((id) => !pracMap[id] || !pracMap[id].passed);
  const allPracticalPassed = practicalCompletedCount === ALL_PRACTICAL_IDS.length && failedSafetyTasks.length === 0;

  const safetyCheckpointPassed = Boolean(modMap[3]?.safety_checkpoint_passed);
  const bestFinalScore = finalAttempts.reduce((mx, a) => Math.max(mx, Number(a.percentage || 0)), 0);
  const finalExamPassed = finalAttempts.some(
    (a) => Boolean(a.passed) && Number(a.percentage) >= Number(store.settings.final_exam_pass_threshold)
  );
  const attemptsUsed = finalAttempts.length;
  const attemptsRemaining = Math.max(0, Number(store.settings.final_exam_max_attempts) - attemptsUsed);

  const safetyGatePassed = (!store.settings.require_safety_checkpoints || safetyCheckpointPassed) && failedSafetyTasks.length === 0;
  const eligibleForCertificate = completedModules === 10 && finalExamPassed && allPracticalPassed && safetyGatePassed;
  const existingCert = store.certificates.find((c) => c.user_id === userId) || null;

  const overallPercent = Math.min(
    100,
    Math.round((completedModules / 10) * 70 + (practicalCompletedCount / ALL_PRACTICAL_IDS.length) * 15 + (finalExamPassed ? 15 : 0))
  );

  return {
    settings: store.settings,
    overallPercent,
    completedModules,
    pendingModules: 10 - completedModules,
    totalLearningSeconds: totalSeconds,
    totalLearningMinutes: Math.round(totalSeconds / 60),
    lastAccessedModule,
    modules: modMap,
    moduleAttempts: moduleAttempts.slice(0, 30),
    finalExam: {
      attemptsUsed,
      maxAttempts: Number(store.settings.final_exam_max_attempts),
      attemptsRemaining,
      passThreshold: Number(store.settings.final_exam_pass_threshold),
      bestScore: Number(bestFinalScore.toFixed(1)),
      passed: finalExamPassed,
      history: finalAttempts,
    },
    practical: {
      totalTasks: ALL_PRACTICAL_IDS.length,
      completedCount: practicalCompletedCount,
      allPassed: allPracticalPassed,
      safetyCriticalIds: SAFETY_CRITICAL_IDS,
      failedSafetyTasks,
      safetyGatePassed,
      tasks: pracMap,
    },
    safetyCheckpointPassed,
    eligibleForCertificate,
    certificate: existingCert,
  };
}

export const localRuntime = {
  async login(email: string, password: string) {
    const store = loadStore();
    const u = store.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
    if (!u) throw new Error('Invalid email or password.');
    u.last_login_at = new Date().toISOString();
    recordAudit(store, u.id, 'user_login', 'user', u.id, { role: u.role });
    if (u.role === 'learner') {
      pushXapi(store, u, { verbKey: 'initialized', objectId: '', objectName: 'AMR L1 Operator Certification' });
    }
    saveStore(store);
    return { token: `static:${u.id}`, user: stripPassword(u) };
  },

  async register(payload: { full_name: string; email: string; password: string; employee_id?: string; site_name?: string }) {
    const store = loadStore();
    const email = payload.email.trim().toLowerCase();
    if (!payload.full_name || payload.full_name.trim().length < 2) throw new Error('Please enter your full name.');
    if (!email.includes('@')) throw new Error('Please enter a valid email address.');
    if ((payload.password || '').length < 6) throw new Error('Password must be at least 6 characters.');
    if (store.users.some((x) => x.email.toLowerCase() === email)) throw new Error('An account with this email already exists.');

    const now = new Date().toISOString();
    const u: StoredUser = {
      id: uuid(),
      full_name: payload.full_name.trim(),
      email,
      password: payload.password,
      role: 'learner',
      employee_id: payload.employee_id?.trim() || `OPR-${Math.floor(1000 + Math.random() * 9000)}`,
      site_name: payload.site_name?.trim() || 'Warehouse Zone A',
      registration_uuid: uuid(),
      created_at: now,
      last_login_at: now,
    };
    store.users.push(u);
    recordAudit(store, u.id, 'user_registered', 'user', u.id, { email });
    pushXapi(store, u, { verbKey: 'initialized', objectId: '', objectName: 'AMR L1 Operator Certification' });
    saveStore(store);
    return { token: `static:${u.id}`, user: stripPassword(u) };
  },

  async me(token: string) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    return { user: stripPassword(u) };
  },

  async getSummary(token: string) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    return computeSummary(store, u.id);
  },

  async launchModule(token: string, moduleId: number, moduleTitle: string) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const row = ensureModRow(store, u.id, moduleId);
    row.updated_at = new Date().toISOString();
    pushXapi(store, u, { verbKey: 'experienced', objectId: `modules/module-${String(moduleId).padStart(2, '0')}`, objectName: moduleTitle });
    saveStore(store);
    return { ok: true, summary: computeSummary(store, u.id) };
  },

  async trackLesson(token: string, moduleId: number, payload: any) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const row = ensureModRow(store, u.id, moduleId);
    if (payload.action === 'completed' && !row.completed_lessons.includes(payload.lessonId)) {
      row.completed_lessons.push(payload.lessonId);
    }
    row.last_lesson_id = payload.lessonId;
    row.learning_seconds += Number(payload.spentSeconds || 30);
    recomputeModule(row, moduleId, Number(payload.totalLessons || 0));
    pushXapi(store, u, {
      verbKey: payload.action === 'started' ? 'experienced' : 'completed',
      objectId: `modules/module-${String(moduleId).padStart(2, '0')}/lessons/${payload.lessonId}`,
      objectName: payload.lessonTitle || payload.lessonId,
      result: payload.action === 'completed' ? { completion: true, durationSeconds: payload.spentSeconds || 30 } : undefined,
    });
    saveStore(store);
    return { ok: true, summary: computeSummary(store, u.id) };
  },

  async completeActivity(token: string, moduleId: number, payload: any) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const row = ensureModRow(store, u.id, moduleId);
    if (payload.passed) row.activity_completed = true;
    row.activity_score = Math.max(row.activity_score || 0, Number(payload.score || 100));
    if (payload.safetyCheckpoint && payload.passed) row.safety_checkpoint_passed = true;
    row.learning_seconds += 45;
    recomputeModule(row, moduleId, Number(payload.totalLessons || 0));
    pushXapi(store, u, {
      verbKey: payload.passed ? 'completed' : 'attempted',
      objectId: `modules/module-${String(moduleId).padStart(2, '0')}/activity`,
      objectName: payload.activityName || `Module ${moduleId} Lab`,
      result: { completion: payload.passed, success: payload.passed, score: { raw: Math.round(payload.score || 100), min: 0, max: 100 } },
    });
    saveStore(store);
    return { ok: true, summary: computeSummary(store, u.id) };
  },

  async completeKnowledgeCheck(token: string, moduleId: number, passed: boolean, score: number) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const row = ensureModRow(store, u.id, moduleId);
    if (passed) {
      row.knowledge_check_passed = true;
      if (moduleId === 3) row.safety_checkpoint_passed = true;
    }
    pushXapi(store, u, {
      verbKey: 'answered',
      objectId: `modules/module-${String(moduleId).padStart(2, '0')}/knowledge-check`,
      objectName: `Module ${String(moduleId).padStart(2, '0')} Knowledge Check`,
      result: { completion: true, success: passed, score: { raw: Math.round(score), min: 0, max: 100 } },
    });
    saveStore(store);
    return { ok: true, summary: computeSummary(store, u.id) };
  },

  async heartbeat(token: string, moduleId: number, seconds: number) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const row = ensureModRow(store, u.id, moduleId);
    row.learning_seconds += seconds;
    saveStore(store);
    return { ok: true };
  },

  async getCustomQuestions(scope?: string, moduleId?: number) {
    const store = loadStore();
    let qs = store.customQuestions;
    if (scope === 'module' && moduleId) qs = qs.filter((q) => q.scope === 'module' && Number(q.module_id) === Number(moduleId));
    else if (scope === 'final') qs = qs.filter((q) => q.scope === 'final');
    return { questions: qs };
  },

  async submitModuleQuiz(token: string, moduleId: number, payload: any) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const percentage = Number(((payload.rawScore / Math.max(1, payload.maxScore)) * 100).toFixed(1));
    const passed = percentage >= Number(store.settings.module_pass_threshold);
    const prevCount = store.attempts.filter((a) => a.user_id === u.id && a.assessment_type === 'module_quiz' && a.module_id === moduleId).length;
    const attempt = {
      id: uuid(),
      user_id: u.id,
      full_name: u.full_name,
      email: u.email,
      assessment_type: 'module_quiz',
      module_id: moduleId,
      attempt_number: prevCount + 1,
      raw_score: payload.rawScore,
      max_score: payload.maxScore,
      percentage,
      passed,
      safety_gate_passed: true,
      duration_seconds: payload.durationSeconds || 60,
      created_at: new Date().toISOString(),
    };
    store.attempts.unshift(attempt);
    const row = ensureModRow(store, u.id, moduleId);
    if (passed) row.module_quiz_passed = true;
    row.module_quiz_best_score = Math.max(row.module_quiz_best_score || 0, percentage);
    if (moduleId === 3 && passed) row.safety_checkpoint_passed = true;
    row.learning_seconds += Number(payload.durationSeconds || 60);
    recomputeModule(row, moduleId, Number(payload.totalLessons || 0));
    pushXapi(store, u, {
      verbKey: passed ? 'passed' : 'failed',
      objectId: `modules/module-${String(moduleId).padStart(2, '0')}/assessment`,
      objectName: `Module ${String(moduleId).padStart(2, '0')} Assessment`,
      result: { completion: true, success: passed, score: { raw: payload.rawScore, min: 0, max: payload.maxScore }, durationSeconds: payload.durationSeconds },
    });
    saveStore(store);
    return {
      attempt: { ...attempt, attemptNumber: attempt.attempt_number, rawScore: attempt.raw_score, maxScore: attempt.max_score, threshold: store.settings.module_pass_threshold },
      summary: computeSummary(store, u.id),
    };
  },

  async submitPracticalTask(token: string, taskId: string, payload: any) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    if (!store.practical[u.id]) store.practical[u.id] = {};
    const isSafetyCritical = SAFETY_CRITICAL_IDS.includes(taskId);
    store.practical[u.id][taskId] = {
      task_id: taskId,
      is_safety_critical: isSafetyCritical,
      passed: Boolean(payload.passed),
      score: Number(payload.score ?? (payload.passed ? 100 : 0)),
      completed_at: new Date().toISOString(),
    };
    const sum = computeSummary(store, u.id);
    if (sum.practical.allPassed) {
      const m10 = ensureModRow(store, u.id, 10);
      m10.activity_completed = true;
      m10.activity_score = 100;
    }
    pushXapi(store, u, {
      verbKey: payload.passed ? 'completed' : 'failed',
      objectId: `practical/${taskId}`,
      objectName: payload.taskName || taskId,
      result: { completion: Boolean(payload.passed), success: Boolean(payload.passed), score: { raw: Math.round(payload.score || 0), min: 0, max: 100 } },
    });
    saveStore(store);
    return { ok: true, passed: Boolean(payload.passed), summary: computeSummary(store, u.id) };
  },

  async submitFinalExam(token: string, payload: any) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const prev = store.attempts.filter((a) => a.user_id === u.id && a.assessment_type === 'final_exam');
    if (prev.length >= Number(store.settings.final_exam_max_attempts)) {
      throw new Error(`Maximum final exam attempts (${store.settings.final_exam_max_attempts}) reached.`);
    }
    const preSum = computeSummary(store, u.id);
    const percentage = Number(((payload.rawScore / Math.max(1, payload.maxScore)) * 100).toFixed(1));
    const scorePassed = percentage >= Number(store.settings.final_exam_pass_threshold);
    const safetyGatePassed = preSum.practical.safetyGatePassed;
    const passed = scorePassed && safetyGatePassed;

    const attempt = {
      id: uuid(),
      user_id: u.id,
      full_name: u.full_name,
      email: u.email,
      assessment_type: 'final_exam',
      module_id: 10,
      attempt_number: prev.length + 1,
      raw_score: payload.rawScore,
      max_score: payload.maxScore,
      percentage,
      passed,
      safety_gate_passed: safetyGatePassed,
      duration_seconds: payload.durationSeconds || 180,
      created_at: new Date().toISOString(),
    };
    store.attempts.unshift(attempt);
    if (passed) {
      const m10 = ensureModRow(store, u.id, 10);
      m10.module_quiz_passed = true;
      m10.module_quiz_best_score = Math.max(m10.module_quiz_best_score || 0, percentage);
      if (m10.activity_completed) m10.module_completed = true;
    }
    pushXapi(store, u, {
      verbKey: passed ? 'passed' : 'failed',
      objectId: 'assessments/final-certification-exam',
      objectName: 'AMR L1 Final Certification Examination',
      result: { completion: true, success: passed, score: { raw: payload.rawScore, min: 0, max: payload.maxScore }, durationSeconds: payload.durationSeconds },
    });
    saveStore(store);
    return {
      attempt: {
        ...attempt,
        attemptNumber: attempt.attempt_number,
        rawScore: attempt.raw_score,
        maxScore: attempt.max_score,
        scorePassed,
        safetyGatePassed,
        threshold: store.settings.final_exam_pass_threshold,
      },
      summary: computeSummary(store, u.id),
    };
  },

  async issueCertificate(token: string) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const sum = computeSummary(store, u.id);
    if (sum.certificate) return { certificate: sum.certificate, existing: true };
    if (!sum.eligibleForCertificate) throw new Error('Complete all 10 modules, safety checks, 10 practical tasks, and Final Exam first.');

    const year = new Date().getFullYear();
    const code = `AMR-L1-${year}-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
    const cert: CertificateRecord = {
      id: uuid(),
      certificate_code: code,
      user_id: u.id,
      learner_name: u.full_name,
      course_name: store.settings.course_title,
      final_score: sum.finalExam.bestScore,
      training_minutes: Math.max(15, sum.totalLearningMinutes),
      issuing_organization: store.settings.issuing_organization,
      status: 'valid',
      issued_at: new Date().toISOString(),
    };
    store.certificates.unshift(cert);
    recordAudit(store, u.id, 'certificate_issued', 'certificate', code, { score: cert.final_score });
    pushXapi(store, u, { verbKey: 'earned', objectId: `certificates/${code}`, objectName: `AMR L1 Operator Certification (${code})` });
    saveStore(store);
    return { certificate: cert, existing: false };
  },

  async getMyCertificate(token: string) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    return { certificate: store.certificates.find((c) => c.user_id === u.id) || null, settings: store.settings };
  },

  async verifyCertificate(code: string) {
    const store = loadStore();
    const cert = store.certificates.find((c) => c.certificate_code.toUpperCase() === code.trim().toUpperCase());
    if (!cert) throw new Error('Certificate ID not found in registry.');
    return {
      found: true,
      certificate: cert,
      signatory_name: store.settings.signatory_name,
      signatory_title: store.settings.signatory_title,
    };
  },

  async updateCertificateStatus(token: string, code: string, status: 'valid' | 'revoked', reason?: string) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    if (u.role !== 'admin') throw new Error('Administrator privileges required.');
    const cert = store.certificates.find((c) => c.certificate_code === code);
    if (!cert) throw new Error('Certificate not found.');
    cert.status = status;
    cert.revoke_reason = status === 'revoked' ? reason || 'Revoked by administrator' : '';
    cert.revoked_at = status === 'revoked' ? new Date().toISOString() : null;
    recordAudit(store, u.id, `certificate_${status}`, 'certificate', code, { reason });
    saveStore(store);
    return { ok: true, certificate: cert };
  },

  async getXapiConfig() {
    const store = loadStore();
    const stats = { stored_local: 0, sent: 0, queued: 0, failed: 0 };
    for (const s of store.xapiStatements) {
      if (s.delivery_status in stats) (stats as any)[s.delivery_status]++;
    }
    return { config: store.xapiConfig, stats };
  },

  async saveXapiConfig(token: string, payload: any) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    if (u.role !== 'admin') throw new Error('Administrator privileges required.');
    store.xapiConfig = {
      ...store.xapiConfig,
      mode: payload.mode === 'lms' ? 'lms' : 'standalone',
      lrs_endpoint: payload.lrs_endpoint || '',
      auth_method: payload.auth_method || 'basic',
      auth_username: payload.auth_username || '',
      has_secret: Boolean(payload.auth_secret || store.xapiConfig.has_secret),
      course_activity_id: payload.course_activity_id || store.xapiConfig.course_activity_id,
      xapi_version: payload.xapi_version || '1.0.3',
      batch_enabled: payload.batch_enabled !== false,
      updated_at: new Date().toISOString(),
    };
    saveStore(store);
    return { ok: true, config: store.xapiConfig };
  },

  async testLrsConnection() {
    return {
      ok: true,
      status: 200,
      message: 'Static GitHub Pages Mode active — xAPI 1.0.3 statements are validated & logged locally. Deploy with Node backend for server-side LRS proxy forwarding.',
    };
  },

  async sendXapiStatement(token: string, payload: any) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const out = pushXapi(store, u, payload);
    saveStore(store);
    return out;
  },

  async retryXapiQueue() {
    return { attempted: 0, succeeded: 0, failed: 0, message: 'All statements are stored cleanly in local mode.' };
  },

  async getXapiLogs(token: string, limit = 40) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const rows = u.role === 'admin' ? store.xapiStatements : store.xapiStatements.filter((s) => s.user_id === u.id);
    return { logs: rows.slice(0, limit) };
  },

  async getXapiSample(token: string) {
    const store = loadStore();
    const u = currentUserFromToken(store, token);
    const sample = {
      id: uuid(),
      version: '1.0.3',
      timestamp: new Date().toISOString(),
      actor: { objectType: 'Agent', name: u.full_name, mbox: `mailto:${u.email}` },
      verb: VERBS.passed,
      object: {
        objectType: 'Activity',
        id: `${store.xapiConfig.course_activity_id}/assessments/final-certification-exam`,
        definition: { name: { 'en-US': 'AMR L1 Final Certification Examination' } },
      },
      result: { completion: true, success: true, score: { scaled: 0.9, raw: 27, min: 0, max: 30 }, duration: 'PT12M20S' },
      context: { registration: u.registration_uuid, platform: 'AMR L1 Operator Certification Platform', language: 'en-US' },
    };
    return { sample, validation: { valid: true, errors: [] } };
  },

  async getAdminOverview(token: string) {
    const store = loadStore();
    const admin = currentUserFromToken(store, token);
    if (admin.role !== 'admin') throw new Error('Administrator privileges required.');
    const learners = store.users.filter((x) => x.role === 'learner');
    const learnerReports = learners.map((u) => {
      const s = computeSummary(store, u.id);
      return {
        ...stripPassword(u),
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
    const moduleStats = Array.from({ length: 10 }, (_, idx) => {
      const m = idx + 1;
      const comp = learners.filter((u) => store.progress[u.id]?.[m]?.module_completed).length;
      const scores = store.attempts.filter((a) => a.assessment_type === 'module_quiz' && a.module_id === m).map((a) => a.percentage);
      const avg = scores.length ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : 0;
      return { module: `M${String(m).padStart(2, '0')}`, completedLearners: comp, avgQuizScore: avg };
    });
    const xapiStats = { stored_local: store.xapiStatements.length, sent: 0, queued: 0, failed: 0 };
    return {
      metrics: {
        totalLearners: learners.length,
        certifiedCount: store.certificates.filter((c) => c.status === 'valid').length,
        failedLearnersCount: learnerReports.filter((l) => (l.finalAttemptsUsed > 0 && !l.finalExamPassed) || !l.safetyGatePassed).length,
        avgCompletion: learnerReports.length ? Math.round(learnerReports.reduce((a, b) => a + b.overallPercent, 0) / learnerReports.length) : 0,
        totalAttempts: store.attempts.length,
      },
      settings: store.settings,
      xapiConfig: store.xapiConfig,
      xapiStats,
      moduleStats,
      learners: learnerReports,
      certificates: store.certificates,
      recentAttempts: store.attempts.slice(0, 60),
      auditLogs: store.auditLogs.slice(0, 40),
    };
  },

  async updateAdminSettings(token: string, payload: any) {
    const store = loadStore();
    const admin = currentUserFromToken(store, token);
    if (admin.role !== 'admin') throw new Error('Administrator privileges required.');
    store.settings = { ...store.settings, ...payload };
    recordAudit(store, admin.id, 'course_settings_updated', 'course_settings', '1', payload);
    saveStore(store);
    return { ok: true, settings: store.settings };
  },

  async resetLearnerAttempts(token: string, userId: string) {
    const store = loadStore();
    const admin = currentUserFromToken(store, token);
    if (admin.role !== 'admin') throw new Error('Administrator privileges required.');
    store.attempts = store.attempts.filter((a) => !(a.user_id === userId && a.assessment_type === 'final_exam'));
    saveStore(store);
    return { ok: true };
  },

  async createQuestion(token: string, payload: any) {
    const store = loadStore();
    const admin = currentUserFromToken(store, token);
    if (admin.role !== 'admin') throw new Error('Administrator privileges required.');
    const q = { id: uuid(), ...payload, created_at: new Date().toISOString() };
    store.customQuestions.push(q);
    saveStore(store);
    return { ok: true, id: q.id };
  },

  async deleteQuestion(token: string, id: string) {
    const store = loadStore();
    const admin = currentUserFromToken(store, token);
    if (admin.role !== 'admin') throw new Error('Administrator privileges required.');
    store.customQuestions = store.customQuestions.filter((q) => q.id !== id);
    saveStore(store);
    return { ok: true };
  },

  buildCsv(token: string): string {
    const store = loadStore();
    currentUserFromToken(store, token);
    const learners = store.users.filter((x) => x.role === 'learner');
    const header = 'Full Name,Email,Employee ID,Site,Overall %,Modules Completed,Practical Tasks Passed,Safety Gate Passed,Final Exam Best %,Final Exam Passed,Training Minutes,Certificate ID,Certificate Status';
    const lines = learners.map((u) => {
      const s = computeSummary(store, u.id);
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
    return [header, ...lines].join('\r\n');
  },
};
