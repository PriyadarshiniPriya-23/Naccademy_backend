-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- Users
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'TESTER',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Projects
-- ============================================================================
CREATE TABLE IF NOT EXISTS projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code    TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  app_url_or_name TEXT,
  domain          TEXT,
  subdomain       TEXT,
  status          TEXT NOT NULL DEFAULT 'TODO', -- TODO | ACTIVE | INACTIVE | COMPLETED
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  description     TEXT
);

-- ============================================================================
-- Modules
-- ============================================================================
CREATE TABLE IF NOT EXISTS modules (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  description   TEXT,
  display_order INTEGER,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  custom_fields JSONB
);

-- ============================================================================
-- Testcases
-- ============================================================================
CREATE TABLE IF NOT EXISTS testcases (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id         UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  preconditions     TEXT,
  priority          TEXT NOT NULL DEFAULT 'MEDIUM',   -- LOW | MEDIUM | HIGH | CRITICAL
  status            TEXT NOT NULL DEFAULT 'DRAFT',    -- DRAFT | READY | DEPRECATED
  automation_status TEXT NOT NULL DEFAULT 'MANUAL',   -- MANUAL | AUTOMATED | NA
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Extended fields (from live DB)
  test_case_id      VARCHAR(50),
  requirement_id    VARCHAR(100),
  test_scenario     TEXT,
  pre_requisites    TEXT,
  test_steps        JSONB,
  expected_result   TEXT,
  actual_result     TEXT,
  test_type         VARCHAR(50),
  creation_date     DATE DEFAULT CURRENT_DATE,
  execution_date    DATE,
  build_version     VARCHAR(100),
  test_data         TEXT,
  comments          TEXT,
  project_id        UUID REFERENCES projects(id) ON DELETE CASCADE,

  -- Unique constraints
  CONSTRAINT testcases_test_case_id_key UNIQUE (test_case_id)
);

-- ============================================================================
-- Testcase steps
-- ============================================================================
CREATE TABLE IF NOT EXISTS testcase_steps (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  testcase_id     UUID NOT NULL REFERENCES testcases(id) ON DELETE CASCADE,
  step_no         INTEGER NOT NULL,
  action          TEXT NOT NULL,
  expected_result TEXT NOT NULL,
  UNIQUE (testcase_id, step_no)
);

-- ============================================================================
-- Test runs
-- ============================================================================
CREATE TABLE IF NOT EXISTS test_runs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  triggered_by UUID REFERENCES users(id),
  started_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at  TIMESTAMPTZ
);

-- ============================================================================
-- Test executions
-- ============================================================================
CREATE TABLE IF NOT EXISTS test_executions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_run_id  UUID NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
  testcase_id  UUID NOT NULL REFERENCES testcases(id) ON DELETE CASCADE,
  executed_by  UUID REFERENCES users(id),
  status       TEXT NOT NULL DEFAULT 'NOT_EXECUTED', -- PASS | FAIL | BLOCKED | NOT_EXECUTED
  actual_result TEXT,
  executed_at  TIMESTAMPTZ,
  UNIQUE (test_run_id, testcase_id)
);

-- ============================================================================
-- Indexes (from current DB)
-- ============================================================================

-- Modules indexes
CREATE INDEX IF NOT EXISTS idx_modules_is_active
  ON modules (is_active);

CREATE INDEX IF NOT EXISTS idx_modules_project_id
  ON modules (project_id);

-- Testcases indexes
CREATE INDEX IF NOT EXISTS idx_testcases_module_id
  ON testcases (module_id);

CREATE INDEX IF NOT EXISTS idx_testcases_project_id
  ON testcases (project_id);

-- Note: DB also has idx_testcases_test_case_id plus a UNIQUE constraint on test_case_id.
-- The UNIQUE already creates an index, but we mirror the DB exactly:
CREATE INDEX IF NOT EXISTS idx_testcases_test_case_id
  ON testcases (test_case_id);
