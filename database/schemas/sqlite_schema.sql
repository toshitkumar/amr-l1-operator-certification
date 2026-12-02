-- AMR L1 Operator Certification Platform
-- Local Zero-Config SQLite Schema (Mirrors 001_initial_postgresql.sql 1:1)

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('learner', 'admin')) DEFAULT 'learner',
  employee_id TEXT DEFAULT '',
  site_name TEXT DEFAULT 'Warehouse Zone A',
  registration_uuid TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS course_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  course_title TEXT NOT NULL DEFAULT 'AMR L1 Operator Certification',
  course_activity_id TEXT NOT NULL DEFAULT 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
  issuing_organization TEXT NOT NULL DEFAULT 'Industrial Robotics Training Academy (AMR L1 Program)',
  signatory_name TEXT NOT NULL DEFAULT 'Director of Robotics Operations',
  signatory_title TEXT NOT NULL DEFAULT 'Authorized Training Signatory',
  module_pass_threshold INTEGER NOT NULL DEFAULT 80,
  final_exam_pass_threshold INTEGER NOT NULL DEFAULT 80,
  final_exam_max_attempts INTEGER NOT NULL DEFAULT 3,
  require_safety_checkpoints INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS learner_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_id INTEGER NOT NULL CHECK (module_id BETWEEN 1 AND 10),
  completed_lessons TEXT NOT NULL DEFAULT '[]',
  activity_completed INTEGER NOT NULL DEFAULT 0,
  activity_score REAL DEFAULT 0,
  knowledge_check_passed INTEGER NOT NULL DEFAULT 0,
  safety_checkpoint_passed INTEGER NOT NULL DEFAULT 0,
  module_quiz_passed INTEGER NOT NULL DEFAULT 0,
  module_quiz_best_score REAL DEFAULT 0,
  module_completed INTEGER NOT NULL DEFAULT 0,
  learning_seconds INTEGER NOT NULL DEFAULT 0,
  last_lesson_id TEXT DEFAULT '',
  updated_at TEXT NOT NULL,
  UNIQUE (user_id, module_id)
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('module_quiz', 'final_exam', 'practical')),
  module_id INTEGER,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  raw_score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  percentage REAL NOT NULL,
  passed INTEGER NOT NULL,
  safety_gate_passed INTEGER NOT NULL DEFAULT 1,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  answers_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS practical_tasks_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id TEXT NOT NULL,
  is_safety_critical INTEGER NOT NULL DEFAULT 0,
  passed INTEGER NOT NULL DEFAULT 0,
  score REAL NOT NULL DEFAULT 0,
  details_json TEXT NOT NULL DEFAULT '{}',
  completed_at TEXT NOT NULL,
  UNIQUE (user_id, task_id)
);

CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  certificate_code TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learner_name TEXT NOT NULL,
  course_name TEXT NOT NULL,
  final_score REAL NOT NULL,
  training_minutes INTEGER NOT NULL DEFAULT 0,
  issuing_organization TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('valid', 'revoked')) DEFAULT 'valid',
  revoke_reason TEXT DEFAULT '',
  issued_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE TABLE IF NOT EXISTS custom_questions (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('module', 'final')),
  module_id INTEGER,
  prompt TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  is_safety_critical INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS xapi_config (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  mode TEXT NOT NULL CHECK (mode IN ('standalone', 'lms')) DEFAULT 'standalone',
  lrs_endpoint TEXT DEFAULT '',
  auth_method TEXT NOT NULL CHECK (auth_method IN ('basic', 'bearer', 'none')) DEFAULT 'basic',
  auth_username TEXT DEFAULT '',
  auth_secret_enc TEXT DEFAULT '',
  course_activity_id TEXT NOT NULL DEFAULT 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
  xapi_version TEXT NOT NULL DEFAULT '1.0.3',
  batch_enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS xapi_statements (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  registration_uuid TEXT NOT NULL,
  verb_iri TEXT NOT NULL,
  verb_display TEXT NOT NULL,
  object_id TEXT NOT NULL,
  statement_json TEXT NOT NULL,
  delivery_status TEXT NOT NULL CHECK (delivery_status IN ('stored_local', 'sent', 'queued', 'failed')) DEFAULT 'stored_local',
  retry_count INTEGER NOT NULL DEFAULT 0,
  lrs_http_status INTEGER,
  lrs_response TEXT DEFAULT '',
  created_at TEXT NOT NULL,
  sent_at TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  details_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL
);
