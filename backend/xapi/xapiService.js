/**
 * Reusable xAPI 1.0.3 Integration Service Layer
 *
 * Supports:
 *  - Mode A (Standalone): Stores validated xAPI 1.0.3 statements locally in SQLite/PG.
 *  - Mode B (External LMS/LRS): Sends statements via secure server-side proxy with
 *    Basic / Bearer auth, X-Experience-API-Version: 1.0.3 header, batching, retry queue,
 *    duplicate prevention, and LRS connection testing.
 */
import crypto from 'node:crypto';
import { db, decryptSecret } from '../config/db.js';

export const XAPI_VERBS = {
  initialized: { id: 'http://adlnet.gov/expapi/verbs/initialized', display: { 'en-US': 'initialized' } },
  experienced: { id: 'http://adlnet.gov/expapi/verbs/experienced', display: { 'en-US': 'experienced' } },
  attempted: { id: 'http://adlnet.gov/expapi/verbs/attempted', display: { 'en-US': 'attempted' } },
  completed: { id: 'http://adlnet.gov/expapi/verbs/completed', display: { 'en-US': 'completed' } },
  passed: { id: 'http://adlnet.gov/expapi/verbs/passed', display: { 'en-US': 'passed' } },
  failed: { id: 'http://adlnet.gov/expapi/verbs/failed', display: { 'en-US': 'failed' } },
  answered: { id: 'http://adlnet.gov/expapi/verbs/answered', display: { 'en-US': 'answered' } },
  progressed: { id: 'http://adlnet.gov/expapi/verbs/progressed', display: { 'en-US': 'progressed' } },
  terminated: { id: 'http://adlnet.gov/expapi/verbs/terminated', display: { 'en-US': 'terminated' } },
  earned: { id: 'http://specification.openbadges.org/xapi/verbs/earned', display: { 'en-US': 'earned' } },
};

export const ACTIVITY_TYPES = {
  course: 'http://adlnet.gov/expapi/activities/course',
  module: 'http://adlnet.gov/expapi/activities/module',
  lesson: 'http://adlnet.gov/expapi/activities/lesson',
  interaction: 'http://adlnet.gov/expapi/activities/interaction',
  assessment: 'http://adlnet.gov/expapi/activities/assessment',
  simulation: 'http://adlnet.gov/expapi/activities/simulation',
  certificate: 'https://w3id.org/xapi/dod-isd/activity-types/certificate',
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const IRI_RE = /^https?:\/\/.+/i;

export function toIsoDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  let out = 'PT';
  if (h > 0) out += `${h}H`;
  if (m > 0) out += `${m}M`;
  out += `${rem}S`;
  return out;
}

export function getXapiConfig(includeSecret = false) {
  const row = db.prepare('SELECT * FROM xapi_config WHERE id = 1').get();
  if (!row) {
    return {
      mode: 'standalone',
      lrs_endpoint: '',
      auth_method: 'basic',
      auth_username: '',
      has_secret: false,
      course_activity_id: 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
      xapi_version: '1.0.3',
      batch_enabled: true,
    };
  }
  const out = {
    mode: row.mode,
    lrs_endpoint: row.lrs_endpoint || '',
    auth_method: row.auth_method || 'basic',
    auth_username: row.auth_username || '',
    has_secret: Boolean(row.auth_secret_enc),
    course_activity_id: row.course_activity_id,
    xapi_version: row.xapi_version || '1.0.3',
    batch_enabled: Boolean(row.batch_enabled),
    updated_at: row.updated_at,
  };
  if (includeSecret) {
    out.auth_secret = decryptSecret(row.auth_secret_enc);
  }
  return out;
}

export function buildStatement({
  id,
  actor,
  verbKey,
  objectId,
  objectName,
  objectDescription,
  objectType = ACTIVITY_TYPES.lesson,
  registration,
  parentActivityId,
  parentActivityName,
  result,
  extensions,
  timestamp,
}) {
  const cfg = getXapiConfig(false);
  const courseId = cfg.course_activity_id.replace(/\/+$/, '');
  const verb = XAPI_VERBS[verbKey] || XAPI_VERBS.experienced;
  const stmtId = id && UUID_RE.test(id) ? id : crypto.randomUUID();
  const regUuid = registration && UUID_RE.test(registration) ? registration : crypto.randomUUID();

  const statement = {
    id: stmtId,
    actor: {
      objectType: 'Agent',
      name: actor?.name || 'AMR Operator Learner',
      mbox: actor?.email ? `mailto:${actor.email}` : 'mailto:operator@amrl1.local',
    },
    verb,
    object: {
      objectType: 'Activity',
      id: IRI_RE.test(objectId || '') ? objectId : `${courseId}/${String(objectId || 'course').replace(/^\/+/, '')}`,
      definition: {
        name: { 'en-US': objectName || 'AMR L1 Operator Certification' },
        description: { 'en-US': objectDescription || 'Industrial AMR L1 Operator Certification learning activity' },
        type: objectType,
      },
    },
    context: {
      registration: regUuid,
      platform: 'AMR L1 Operator Certification Platform',
      language: 'en-US',
      contextActivities: {
        grouping: [
          {
            objectType: 'Activity',
            id: courseId,
            definition: {
              name: { 'en-US': 'AMR L1 Operator Certification' },
              type: ACTIVITY_TYPES.course,
            },
          },
        ],
      },
    },
    timestamp: timestamp || new Date().toISOString(),
  };

  if (parentActivityId) {
    statement.context.contextActivities.parent = [
      {
        objectType: 'Activity',
        id: IRI_RE.test(parentActivityId) ? parentActivityId : `${courseId}/${parentActivityId.replace(/^\/+/, '')}`,
        definition: {
          name: { 'en-US': parentActivityName || 'AMR L1 Course Module' },
          type: ACTIVITY_TYPES.module,
        },
      },
    ];
  }

  if (extensions && Object.keys(extensions).length > 0) {
    statement.context.extensions = extensions;
  }

  if (result && Object.keys(result).length > 0) {
    const cleanResult = {};
    if (typeof result.completion === 'boolean') cleanResult.completion = result.completion;
    if (typeof result.success === 'boolean') cleanResult.success = result.success;
    if (result.response !== undefined) cleanResult.response = String(result.response).slice(0, 500);
    if (result.durationSeconds !== undefined) {
      cleanResult.duration = toIsoDuration(result.durationSeconds);
    } else if (result.duration) {
      cleanResult.duration = result.duration;
    }
    if (result.score) {
      const raw = Number(result.score.raw ?? 0);
      const min = Number(result.score.min ?? 0);
      const max = Math.max(Number(result.score.max ?? 100), min + 1);
      const scaled = Math.max(-1, Math.min(1, Number(((raw - min) / (max - min)).toFixed(4))));
      cleanResult.score = { raw, min, max, scaled };
    }
    if (result.extensions) cleanResult.extensions = result.extensions;
    statement.result = cleanResult;
  }

  return statement;
}

export function validateStatement(stmt) {
  const errors = [];
  if (!stmt || typeof stmt !== 'object') return { valid: false, errors: ['Statement must be a JSON object'] };
  if (!stmt.id || !UUID_RE.test(stmt.id)) errors.push('Missing or invalid UUID statement id');
  if (!stmt.actor || (!stmt.actor.mbox && !stmt.actor.account)) errors.push('Actor must include mbox or account');
  if (!stmt.verb || !IRI_RE.test(stmt.verb.id || '')) errors.push('Verb must include a valid IRI id');
  if (!stmt.object || !IRI_RE.test(stmt.object.id || '')) errors.push('Object must include a valid Activity IRI id');
  if (!stmt.timestamp || Number.isNaN(Date.parse(stmt.timestamp))) errors.push('Invalid UTC ISO-8601 timestamp');
  if (stmt.context?.registration && !UUID_RE.test(stmt.context.registration)) {
    errors.push('Invalid context.registration UUID');
  }
  if (stmt.result?.score?.scaled !== undefined) {
    const sc = Number(stmt.result.score.scaled);
    if (Number.isNaN(sc) || sc < -1 || sc > 1) errors.push('result.score.scaled must be between -1 and 1');
  }
  return { valid: errors.length === 0, errors };
}

function buildLrsHeaders(cfg) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Experience-API-Version': cfg.xapi_version || '1.0.3',
  };
  if (cfg.auth_method === 'basic' && cfg.auth_username) {
    const token = Buffer.from(`${cfg.auth_username}:${cfg.auth_secret || ''}`).toString('base64');
    headers.Authorization = `Basic ${token}`;
  } else if (cfg.auth_method === 'bearer' && cfg.auth_secret) {
    headers.Authorization = `Bearer ${cfg.auth_secret}`;
  }
  return headers;
}

function statementsUrl(endpoint) {
  const base = String(endpoint || '').trim().replace(/\/+$/, '');
  if (!base) return '';
  return base.endsWith('/statements') ? base : `${base}/statements`;
}

export async function postStatementsToLrs(statements, cfgOverride = null) {
  const cfg = cfgOverride || getXapiConfig(true);
  const url = statementsUrl(cfg.lrs_endpoint);
  if (!url) {
    return { ok: false, status: 0, body: 'LRS endpoint is not configured' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: buildLrsHeaders(cfg),
      body: JSON.stringify(Array.isArray(statements) ? statements : [statements]),
      signal: controller.signal,
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, body: text.slice(0, 500) };
  } catch (err) {
    return { ok: false, status: 0, body: String(err?.message || err).slice(0, 300) };
  } finally {
    clearTimeout(timer);
  }
}

export async function testLrsConnection(overrideCfg = null) {
  const cfg = overrideCfg || getXapiConfig(true);
  const base = String(cfg.lrs_endpoint || '').trim().replace(/\/+$/, '');
  if (!base || !IRI_RE.test(base)) {
    return { ok: false, status: 0, message: 'Please enter a valid https:// or http:// LRS endpoint URL.' };
  }
  const probeUrl = base.endsWith('/statements') ? `${base}?limit=1` : `${base}/about`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(probeUrl, {
      method: 'GET',
      headers: buildLrsHeaders(cfg),
      signal: controller.signal,
    });
    const body = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      message: res.ok ? `Connected to LRS (HTTP ${res.status})` : `LRS responded with HTTP ${res.status}: ${body.slice(0, 180)}`,
    };
  } catch (err) {
    return { ok: false, status: 0, message: `Connection failed: ${String(err?.message || err)}` };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Validate, deduplicate, persist locally, and if in Mode B (LMS/LRS) forward to external LRS.
 * Failed sends stay in the retry queue (`delivery_status = 'failed'`).
 */
export async function recordAndSendStatement(user, params) {
  const statement = buildStatement({
    ...params,
    actor: { name: user.full_name, email: user.email },
    registration: params.registration || user.registration_uuid,
  });

  const check = validateStatement(statement);
  if (!check.valid) {
    throw new Error(`Invalid xAPI 1.0.3 statement: ${check.errors.join('; ')}`);
  }

  // Duplicate prevention by UUID
  const existing = db.prepare('SELECT id, delivery_status FROM xapi_statements WHERE id = ?').get(statement.id);
  if (existing) {
    return { statement, duplicate: true, delivery_status: existing.delivery_status };
  }

  const cfg = getXapiConfig(true);
  const now = new Date().toISOString();
  const verbDisplay = statement.verb.display?.['en-US'] || statement.verb.id.split('/').pop();

  let deliveryStatus = 'stored_local';
  let httpStatus = null;
  let lrsResponse = '';
  let sentAt = null;
  let retryCount = 0;

  if (cfg.mode === 'lms' && cfg.lrs_endpoint) {
    const res = await postStatementsToLrs([statement], cfg);
    httpStatus = res.status;
    lrsResponse = res.body;
    if (res.ok) {
      deliveryStatus = 'sent';
      sentAt = new Date().toISOString();
    } else {
      deliveryStatus = 'failed';
      retryCount = 1;
    }
  }

  db.prepare(
    `INSERT INTO xapi_statements (
      id, user_id, registration_uuid, verb_iri, verb_display, object_id,
      statement_json, delivery_status, retry_count, lrs_http_status, lrs_response, created_at, sent_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    statement.id,
    user.id || null,
    statement.context.registration,
    statement.verb.id,
    verbDisplay,
    statement.object.id,
    JSON.stringify(statement),
    deliveryStatus,
    retryCount,
    httpStatus,
    lrsResponse,
    now,
    sentAt
  );

  return { statement, duplicate: false, delivery_status: deliveryStatus, lrs_http_status: httpStatus };
}

export async function retryFailedStatements() {
  const cfg = getXapiConfig(true);
  if (cfg.mode !== 'lms' || !cfg.lrs_endpoint) {
    return { attempted: 0, succeeded: 0, failed: 0, message: 'LRS not configured in LMS mode.' };
  }
  const rows = db
    .prepare(`SELECT * FROM xapi_statements WHERE delivery_status IN ('failed', 'queued') ORDER BY created_at ASC LIMIT 50`)
    .all();

  if (rows.length === 0) {
    return { attempted: 0, succeeded: 0, failed: 0, message: 'No failed or queued statements pending.' };
  }

  const parsed = rows.map((r) => JSON.parse(r.statement_json));
  const res = await postStatementsToLrs(parsed, cfg);
  const now = new Date().toISOString();

  if (res.ok) {
    const upd = db.prepare(
      `UPDATE xapi_statements SET delivery_status = 'sent', retry_count = retry_count + 1, lrs_http_status = ?, lrs_response = ?, sent_at = ? WHERE id = ?`
    );
    for (const r of rows) {
      upd.run(res.status, res.body, now, r.id);
    }
    return { attempted: rows.length, succeeded: rows.length, failed: 0, status: res.status };
  }

  const updFail = db.prepare(
    `UPDATE xapi_statements SET delivery_status = 'failed', retry_count = retry_count + 1, lrs_http_status = ?, lrs_response = ? WHERE id = ?`
  );
  for (const r of rows) {
    updFail.run(res.status, res.body, r.id);
  }
  return { attempted: rows.length, succeeded: 0, failed: rows.length, status: res.status, error: res.body };
}
