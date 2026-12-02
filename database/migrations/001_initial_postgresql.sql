-- AMR L1 Operator Certification Platform
-- Production PostgreSQL Schema & Initial Migration (001_initial_postgresql.sql)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('learner', 'admin')) DEFAULT 'learner',
  employee_id VARCHAR(64),
  site_name VARCHAR(120),
  registration_uuid UUID NOT NULL DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS course_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  course_title VARCHAR(200) NOT NULL DEFAULT 'AMR L1 Operator Certification',
  course_activity_id TEXT NOT NULL DEFAULT 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
  issuing_organization VARCHAR(200) NOT NULL DEFAULT 'Industrial Robotics Training Academy (AMR L1 Program)',
  signatory_name VARCHAR(150) NOT NULL DEFAULT 'Director of Robotics Operations',
  signatory_title VARCHAR(150) NOT NULL DEFAULT 'Authorized Training Signatory',
  module_pass_threshold INTEGER NOT NULL DEFAULT 80,
  final_exam_pass_threshold INTEGER NOT NULL DEFAULT 80,
  final_exam_max_attempts INTEGER NOT NULL DEFAULT 3,
  require_safety_checkpoints BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS learner_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_id INTEGER NOT NULL CHECK (module_id BETWEEN 1 AND 10),
  completed_lessons JSONB NOT NULL DEFAULT '[]'::jsonb,
  activity_completed BOOLEAN NOT NULL DEFAULT FALSE,
  activity_score NUMERIC(5,2) DEFAULT 0,
  knowledge_check_passed BOOLEAN NOT NULL DEFAULT FALSE,
  safety_checkpoint_passed BOOLEAN NOT NULL DEFAULT FALSE,
  module_quiz_passed BOOLEAN NOT NULL DEFAULT FALSE,
  module_quiz_best_score NUMERIC(5,2) DEFAULT 0,
  module_completed BOOLEAN NOT NULL DEFAULT FALSE,
  learning_seconds INTEGER NOT NULL DEFAULT 0,
  last_lesson_id VARCHAR(64),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, module_id)
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_type VARCHAR(30) NOT NULL CHECK (assessment_type IN ('module_quiz', 'final_exam', 'practical')),
  module_id INTEGER,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  raw_score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  percentage NUMERIC(5,2) NOT NULL,
  passed BOOLEAN NOT NULL,
  safety_gate_passed BOOLEAN NOT NULL DEFAULT TRUE,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS practical_tasks_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id VARCHAR(64) NOT NULL,
  is_safety_critical BOOLEAN NOT NULL DEFAULT FALSE,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  score NUMERIC(5,2) NOT NULL DEFAULT 0,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, task_id)
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_code VARCHAR(40) NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learner_name VARCHAR(150) NOT NULL,
  course_name VARCHAR(200) NOT NULL,
  final_score NUMERIC(5,2) NOT NULL,
  training_minutes INTEGER NOT NULL DEFAULT 0,
  issuing_organization VARCHAR(200) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('valid', 'revoked')) DEFAULT 'valid',
  revoke_reason TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS custom_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope VARCHAR(20) NOT NULL CHECK (scope IN ('module', 'final')),
  module_id INTEGER,
  prompt TEXT NOT NULL,
  options_json JSONB NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  is_safety_critical BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS xapi_config (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  mode VARCHAR(20) NOT NULL CHECK (mode IN ('standalone', 'lms')) DEFAULT 'standalone',
  lrs_endpoint TEXT DEFAULT '',
  auth_method VARCHAR(20) NOT NULL CHECK (auth_method IN ('basic', 'bearer', 'none')) DEFAULT 'basic',
  auth_username TEXT DEFAULT '',
  auth_secret_enc TEXT DEFAULT '',
  course_activity_id TEXT NOT NULL DEFAULT 'https://training.greyorange-amr.local/courses/amr-l1-operator-certification',
  xapi_version VARCHAR(16) NOT NULL DEFAULT '1.0.3',
  batch_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS xapi_statements (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  registration_uuid UUID NOT NULL,
  verb_iri TEXT NOT NULL,
  verb_display VARCHAR(80) NOT NULL,
  object_id TEXT NOT NULL,
  statement_json JSONB NOT NULL,
  delivery_status VARCHAR(20) NOT NULL CHECK (delivery_status IN ('stored_local', 'sent', 'queued', 'failed')) DEFAULT 'stored_local',
  retry_count INTEGER NOT NULL DEFAULT 0,
  lrs_http_status INTEGER,
  lrs_response TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  target_type VARCHAR(60),
  target_id VARCHAR(120),
  details_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_progress_user ON learner_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON assessment_attempts(user_id, assessment_type);
CREATE INDEX IF NOT EXISTS idx_certs_code ON certificates(certificate_code);
CREATE INDEX IF NOT EXISTS idx_xapi_status ON xapi_statements(delivery_status, created_at);
