/**
 * Automated End-to-End API, Assessment, Safety-Gate, Certificate PDF, and xAPI 1.0.3 Test Suite
 * Uses Node.js built-in test runner (`node --test`) + local mock Test LRS server.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate test database BEFORE importing app
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'amr-l1-test-'));
process.env.AMR_DB_PATH = path.join(tmpDir, 'test.sqlite3');

const { createApp } = await import('../server.js');
const { ALL_PRACTICAL_IDS, SAFETY_CRITICAL_PRACTICAL_IDS } = await import('../services/eligibility.js');

let appServer;
let baseUrl;
let lrsServer;
let lrsUrl;
let lrsFailMode = false;
const lrsReceivedStatements = [];
let lrsLastHeaders = null;

async function api(route, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const contentType = res.headers.get('content-type') || '';
  let data;
  if (contentType.includes('application/json')) {
    data = await res.json();
  } else if (contentType.includes('application/pdf')) {
    data = Buffer.from(await res.arrayBuffer());
  } else {
    data = await res.text();
  }
  return { status: res.status, headers: res.headers, data };
}

before(async () => {
  // 1. Start mock Test LRS (simulates SCORM Cloud / Veracity / Watershed LRS)
  lrsServer = http.createServer((req, res) => {
    lrsLastHeaders = req.headers;
    if (lrsFailMode) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Simulated LRS outage' }));
      return;
    }
    if (req.url?.endsWith('/about') && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'X-Experience-API-Version': '1.0.3',
      });
      res.end(JSON.stringify({ version: ['1.0.3'] }));
      return;
    }
    if (req.url?.includes('/statements') && req.method === 'POST') {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
      });
      req.on('end', () => {
        try {
          const parsed = JSON.parse(raw);
          const list = Array.isArray(parsed) ? parsed : [parsed];
          lrsReceivedStatements.push(...list);
          res.writeHead(200, {
            'Content-Type': 'application/json',
            'X-Experience-API-Version': '1.0.3',
          });
          res.end(JSON.stringify(list.map((s) => s.id)));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => lrsServer.listen(0, '127.0.0.1', resolve));
  const lrsAddr = lrsServer.address();
  lrsUrl = `http://127.0.0.1:${lrsAddr.port}/xapi`;

  // 2. Start AMR Certification Express App on ephemeral port
  const app = createApp();
  appServer = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => appServer.once('listening', resolve));
  const appAddr = appServer.address();
  baseUrl = `http://127.0.0.1:${appAddr.port}`;
});

after(async () => {
  if (appServer) await new Promise((resolve) => appServer.close(resolve));
  if (lrsServer) await new Promise((resolve) => lrsServer.close(resolve));
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
    // ignore Windows file lock cleanup warning
  }
});

let learnerToken;
let learnerUser;
let adminToken;
let issuedCertCode;

test('1. Health endpoint reports service and xAPI 1.0.3', async () => {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.ok, true);
  assert.equal(res.data.xapiVersion, '1.0.3');
});

test('2. Auth registration, login, invalid credentials rejection, and RBAC enforcement', async () => {
  // Register fresh learner
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      full_name: 'Ravi Sharma',
      email: 'ravi.operator@warehouse.local',
      password: 'SafePassword123',
      employee_id: 'OPR-5510',
      site_name: 'Fulfillment Hub 01',
    },
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);
  assert.equal(reg.data.user.role, 'learner');
  learnerToken = reg.data.token;
  learnerUser = reg.data.user;

  // Duplicate email rejected
  const dup = await api('/api/auth/register', {
    method: 'POST',
    body: { full_name: 'Ravi Duplicate', email: 'ravi.operator@warehouse.local', password: 'SafePassword123' },
  });
  assert.equal(dup.status, 409);

  // Invalid password rejected
  const badLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'ravi.operator@warehouse.local', password: 'WrongPassword' },
  });
  assert.equal(badLogin.status, 401);

  // Learner cannot access Admin API (RBAC)
  const forbidden = await api('/api/admin/overview', { token: learnerToken });
  assert.equal(forbidden.status, 403);

  // Admin login works
  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@amrl1.local', password: 'Admin@123' },
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.data.user.role, 'admin');
  adminToken = adminLogin.data.token;
});

test('3. Incomplete learner is blocked from certificate issuance', async () => {
  const res = await api('/api/certificates/issue', { method: 'POST', token: learnerToken });
  assert.equal(res.status, 403);
  assert.ok(Array.isArray(res.data.missing));
  assert.ok(res.data.missing.length >= 3);
});

test('4. Complete all 10 modules (lessons, interactive activities, Module 03 safety checkpoint, module quizzes) with persistence', async () => {
  for (let m = 1; m <= 10; m++) {
    const launch = await api(`/api/course/module/${m}/launch`, {
      method: 'POST',
      token: learnerToken,
      body: { moduleTitle: `Module ${String(m).padStart(2, '0')}` },
    });
    assert.equal(launch.status, 200);

    const lesson = await api(`/api/course/module/${m}/lesson`, {
      method: 'POST',
      token: learnerToken,
      body: { lessonId: `m${m}-l1`, lessonTitle: `Module ${m} Core Lesson`, action: 'completed', totalLessons: 1, spentSeconds: 60 },
    });
    assert.equal(lesson.status, 200);

    const activity = await api(`/api/course/module/${m}/activity`, {
      method: 'POST',
      token: learnerToken,
      body: {
        activityName: `Module ${m} Lab`,
        score: 100,
        passed: true,
        totalLessons: 1,
        safetyCheckpoint: m === 3,
      },
    });
    assert.equal(activity.status, 200);

    const kc = await api(`/api/course/module/${m}/knowledge-check`, {
      method: 'POST',
      token: learnerToken,
      body: { passed: true, score: 100 },
    });
    assert.equal(kc.status, 200);

    const quiz = await api(`/api/assessments/module/${m}/submit`, {
      method: 'POST',
      token: learnerToken,
      body: { rawScore: 5, maxScore: 5, durationSeconds: 45, totalLessons: 1 },
    });
    assert.equal(quiz.status, 200);
    assert.equal(quiz.data.attempt.passed, true);
  }

  const summary = await api('/api/course/summary', { token: learnerToken });
  assert.equal(summary.status, 200);
  assert.equal(summary.data.completedModules, 10);
  assert.equal(summary.data.safetyCheckpointPassed, true);
  assert.equal(summary.data.eligibleForCertificate, false); // Still needs practicals + final exam
});

test('5. Mandatory Safety Gate blocks Final Exam pass and Certification if ANY safety-critical practical task fails', async () => {
  // Pass 9 practical tasks, FAIL 1 safety-critical practical task (prac_2_safety_zones)
  for (const taskId of ALL_PRACTICAL_IDS) {
    const pass = taskId !== 'prac_2_safety_zones';
    const res = await api(`/api/assessments/practical/${taskId}`, {
      method: 'POST',
      token: learnerToken,
      body: { taskName: taskId, passed: pass, score: pass ? 100 : 40 },
    });
    assert.equal(res.status, 200);
  }

  // Attempt 1 on Final Exam with 28/30 (93.3% > 80%) MUST FAIL because safety gate is failed!
  const examBlocked = await api('/api/assessments/final-exam/submit', {
    method: 'POST',
    token: learnerToken,
    body: { rawScore: 28, maxScore: 30, durationSeconds: 300 },
  });
  assert.equal(examBlocked.status, 200);
  assert.equal(examBlocked.data.attempt.scorePassed, true);
  assert.equal(examBlocked.data.attempt.safetyGatePassed, false);
  assert.equal(examBlocked.data.attempt.passed, false);

  // Certificate issuance MUST still be rejected (403)
  const certDenied = await api('/api/certificates/issue', { method: 'POST', token: learnerToken });
  assert.equal(certDenied.status, 403);
});

test('6. Passing failed safety task + Final Exam retry grants eligibility, issues unique PDF certificate with QR, supports verify/revoke/restore', async () => {
  // Now pass the safety-critical task
  const fixSafety = await api('/api/assessments/practical/prac_2_safety_zones', {
    method: 'POST',
    token: learnerToken,
    body: { taskName: 'Safety Zones Check', passed: true, score: 100 },
  });
  assert.equal(fixSafety.status, 200);
  assert.equal(fixSafety.data.summary.practical.safetyGatePassed, true);
  assert.equal(fixSafety.data.summary.practical.allPassed, true);

  // Attempt 2 on Final Exam with low score (18/30 = 60%) fails
  const examFail = await api('/api/assessments/final-exam/submit', {
    method: 'POST',
    token: learnerToken,
    body: { rawScore: 18, maxScore: 30, durationSeconds: 200 },
  });
  assert.equal(examFail.status, 200);
  assert.equal(examFail.data.attempt.passed, false);
  assert.equal(examFail.data.attempt.attemptNumber, 2);

  // Attempt 3 on Final Exam passes (27/30 = 90%)
  const examPass = await api('/api/assessments/final-exam/submit', {
    method: 'POST',
    token: learnerToken,
    body: { rawScore: 27, maxScore: 30, durationSeconds: 420 },
  });
  assert.equal(examPass.status, 200);
  assert.equal(examPass.data.attempt.passed, true);
  assert.equal(examPass.data.summary.eligibleForCertificate, true);
  assert.equal(examPass.data.summary.finalExam.history.length, 3);

  // Attempt 4 exceeds max attempts (3) and is rejected
  const examOverLimit = await api('/api/assessments/final-exam/submit', {
    method: 'POST',
    token: learnerToken,
    body: { rawScore: 30, maxScore: 30, durationSeconds: 100 },
  });
  assert.equal(examOverLimit.status, 403);

  // Issue Certificate
  const issue = await api('/api/certificates/issue', { method: 'POST', token: learnerToken });
  assert.equal(issue.status, 201);
  assert.equal(issue.data.existing, false);
  assert.match(issue.data.certificate.certificate_code, /^AMR-L1-\d{4}-[A-F0-9]+$/);
  issuedCertCode = issue.data.certificate.certificate_code;

  // Second issue call returns existing certificate (prevents duplicate certificate IDs)
  const issueDup = await api('/api/certificates/issue', { method: 'POST', token: learnerToken });
  assert.equal(issueDup.status, 200);
  assert.equal(issueDup.data.existing, true);
  assert.equal(issueDup.data.certificate.certificate_code, issuedCertCode);

  // Download A4 Landscape PDF & check %PDF- header
  const pdf = await api(`/api/certificates/${issuedCertCode}/pdf`);
  assert.equal(pdf.status, 200);
  assert.ok(Buffer.isBuffer(pdf.data));
  assert.equal(pdf.data.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.ok(pdf.data.length > 2000);

  // Public verification works without login
  const verifyValid = await api(`/api/certificates/verify/${issuedCertCode}`);
  assert.equal(verifyValid.status, 200);
  assert.equal(verifyValid.data.found, true);
  assert.equal(verifyValid.data.certificate.status, 'valid');
  assert.equal(verifyValid.data.certificate.learner_name, 'Ravi Sharma');

  // Admin revokes certificate -> verification reports revoked
  const revoke = await api(`/api/certificates/${issuedCertCode}/status`, {
    method: 'POST',
    token: adminToken,
    body: { status: 'revoked', reason: 'Annual safety refresher required' },
  });
  assert.equal(revoke.status, 200);
  const verifyRevoked = await api(`/api/certificates/verify/${issuedCertCode}`);
  assert.equal(verifyRevoked.data.certificate.status, 'revoked');
  assert.equal(verifyRevoked.data.certificate.revoke_reason, 'Annual safety refresher required');

  // Admin restores certificate
  await api(`/api/certificates/${issuedCertCode}/status`, {
    method: 'POST',
    token: adminToken,
    body: { status: 'valid' },
  });
  const verifyRestored = await api(`/api/certificates/verify/${issuedCertCode}`);
  assert.equal(verifyRestored.data.certificate.status, 'valid');
});

test('7. xAPI 1.0.3 Mode B LRS proxy, secret non-exposure, connection test, delivery, and failed retry queue', async () => {
  // Configure Mode B pointing to local mock LRS
  const saveCfg = await api('/api/xapi/config', {
    method: 'POST',
    token: adminToken,
    body: {
      mode: 'lms',
      lrs_endpoint: lrsUrl,
      auth_method: 'basic',
      auth_username: 'lrs_test_key',
      auth_secret: 'super_secret_lrs_password_999',
      xapi_version: '1.0.3',
      batch_enabled: true,
    },
  });
  assert.equal(saveCfg.status, 200);
  assert.equal(saveCfg.data.config.has_secret, true);
  // Secret MUST NEVER be returned in plaintext to client
  assert.equal(saveCfg.data.config.auth_secret, undefined);
  assert.equal(saveCfg.data.config.auth_secret_enc, undefined);

  // Connection tester succeeds
  const connOk = await api('/api/xapi/test-connection', { method: 'POST', token: adminToken, body: {} });
  assert.equal(connOk.status, 200);
  assert.equal(connOk.data.ok, true);

  // Dispatch live xAPI statement -> reaches mock LRS with xAPI 1.0.3 header & Basic auth
  const beforeCount = lrsReceivedStatements.length;
  const stmtRes = await api('/api/xapi/statement', {
    method: 'POST',
    token: learnerToken,
    body: {
      verbKey: 'experienced',
      objectId: 'modules/module-02',
      objectName: 'Module 02 – AMR Hardware & Components',
    },
  });
  assert.equal(stmtRes.status, 201);
  assert.equal(stmtRes.data.delivery_status, 'sent');
  assert.equal(lrsReceivedStatements.length, beforeCount + 1);
  assert.equal(lrsLastHeaders['x-experience-api-version'], '1.0.3');
  assert.ok(String(lrsLastHeaders.authorization || '').startsWith('Basic '));

  const lastStmt = lrsReceivedStatements[lrsReceivedStatements.length - 1];
  assert.equal(lastStmt.actor.mbox, `mailto:${learnerUser.email}`);
  assert.equal(lastStmt.context.registration, learnerUser.registration_uuid);

  // Duplicate statement ID prevention
  const dupStmt = await api('/api/xapi/statement', {
    method: 'POST',
    token: learnerToken,
    body: {
      id: stmtRes.data.statement.id,
      verbKey: 'experienced',
      objectId: 'modules/module-02',
      objectName: 'Module 02 Duplicate Check',
    },
  });
  assert.equal(dupStmt.status, 201);
  assert.equal(dupStmt.data.duplicate, true);
  assert.equal(lrsReceivedStatements.length, beforeCount + 1);

  // Simulate LRS outage -> statement safely lands in failed retry queue
  lrsFailMode = true;
  const failStmt = await api('/api/xapi/statement', {
    method: 'POST',
    token: learnerToken,
    body: {
      verbKey: 'completed',
      objectId: 'modules/module-05/activity',
      objectName: 'Interactive Warehouse Map Simulation',
      result: { completion: true, success: true, score: { raw: 95, min: 0, max: 100 } },
    },
  });
  assert.equal(failStmt.status, 201);
  assert.equal(failStmt.data.delivery_status, 'failed');

  // Restore LRS & run batch retry queue -> statement is delivered
  lrsFailMode = false;
  const retry = await api('/api/xapi/retry-queue', { method: 'POST', token: adminToken });
  assert.equal(retry.status, 200);
  assert.ok(retry.data.succeeded >= 1);
});

test('8. Admin analytics overview, configurable thresholds, custom question CRUD, and CSV report export', async () => {
  const overview = await api('/api/admin/overview', { token: adminToken });
  assert.equal(overview.status, 200);
  assert.ok(overview.data.metrics.totalLearners >= 2);
  assert.equal(overview.data.moduleStats.length, 10);

  // Update passing thresholds
  const upd = await api('/api/admin/settings', {
    method: 'PUT',
    token: adminToken,
    body: { module_pass_threshold: 75, final_exam_pass_threshold: 85, final_exam_max_attempts: 4 },
  });
  assert.equal(upd.status, 200);
  assert.equal(upd.data.settings.final_exam_pass_threshold, 85);
  assert.equal(upd.data.settings.final_exam_max_attempts, 4);

  // Create & delete custom question
  const createQ = await api('/api/admin/questions', {
    method: 'POST',
    token: adminToken,
    body: {
      scope: 'module',
      module_id: 3,
      prompt: 'When an AMR stops in a walkway, what must an L1 operator do first?',
      options: ['Check surroundings and look at the status screen', 'Push the robot manually', 'Unplug the battery immediately'],
      correct_index: 0,
      explanation: 'Always assess safety and inspect status indicators before taking action.',
      is_safety_critical: true,
    },
  });
  assert.equal(createQ.status, 201);
  assert.ok(createQ.data.id);

  const listQ = await api('/api/assessments/custom-questions?scope=module&moduleId=3', { token: learnerToken });
  assert.equal(listQ.status, 200);
  assert.ok(listQ.data.questions.some((q) => q.id === createQ.data.id));

  const delQ = await api(`/api/admin/questions/${createQ.data.id}`, { method: 'DELETE', token: adminToken });
  assert.equal(delQ.status, 200);

  // Export CSV report
  const csv = await api('/api/admin/export/csv', { token: adminToken });
  assert.equal(csv.status, 200);
  assert.ok(csv.data.includes('Full Name,Email,Employee ID'));
  assert.ok(csv.data.includes('Ravi Sharma'));
  assert.ok(csv.data.includes(issuedCertCode));

  // Verify safety critical task constant matches expected 4 mandatory tasks
  assert.equal(SAFETY_CRITICAL_PRACTICAL_IDS.length, 4);
});
