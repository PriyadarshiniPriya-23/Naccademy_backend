-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- Users
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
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
  id              SERIAL PRIMARY KEY,
  project_code    TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  app_url_or_name TEXT,
  domain          TEXT,
  subdomain       TEXT,
  status          TEXT, -- TODO | ACTIVE | INACTIVE | COMPLETED
  created_by      INTEGER REFERENCES users(id),
  project_type    VARCHAR(20), -- PERSONAL | ASSIGNED
  is_assigned     BOOLEAN DEFAULT false,
  assigned_to     INTEGER REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  description     TEXT
);

-- ============================================================================
-- Modules
-- ============================================================================
DROP TABLE IF EXISTS modules CASCADE;

CREATE TABLE modules (
  id            SERIAL PRIMARY KEY,
  project_id    INTEGER NOT NULL,
  name          TEXT NOT NULL,
  description   TEXT,
  display_order INTEGER,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  custom_fields JSONB,
  created_by    INTEGER,
  CONSTRAINT fk_modules_project_id 
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- ============================================================================
-- Defects
-- ============================================================================

CREATE TABLE IF NOT EXISTS defects (
  id               SERIAL PRIMARY KEY,
  defect_id        VARCHAR(50) NOT NULL UNIQUE,
  project_id       INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  module_id        INTEGER,
  testcase_id      INTEGER,
  summary          TEXT NOT NULL,
  description      TEXT,
  severity         VARCHAR(20) NOT NULL DEFAULT 'S3',
  priority         VARCHAR(20) NOT NULL DEFAULT 'P2',
  status           VARCHAR(50) NOT NULL DEFAULT 'Open',
  reported_by      INTEGER,
  assigned_to      INTEGER,
  platform_type    VARCHAR(50),
  os               VARCHAR(50),
  browser_info     VARCHAR(200),
  environment      VARCHAR(50),
  application_url  TEXT,
  steps_to_reproduce TEXT,
  actual_result    TEXT,
  expected_result  TEXT,
  defect_video_url TEXT,
  screenshots      JSONB,
  build_version    VARCHAR(100),
  additional_notes TEXT,
  root_cause       TEXT,
  resolution_notes TEXT,
  reported_date    DATE DEFAULT CURRENT_DATE,
  resolved_date    DATE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for defects
CREATE INDEX IF NOT EXISTS idx_defects_project_id
  ON defects (project_id);

CREATE INDEX IF NOT EXISTS idx_defects_status
  ON defects (status);


-- ============================================================================
-- Testcases
-- ============================================================================
CREATE TABLE IF NOT EXISTS testcases (
  id                SERIAL PRIMARY KEY,
  module_id         INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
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
  project_id        INTEGER REFERENCES projects(id) ON DELETE CASCADE,

  -- Unique constraints
  CONSTRAINT testcases_test_case_id_key UNIQUE (test_case_id)
);

-- ============================================================================
-- Testcase steps
-- ============================================================================
CREATE TABLE IF NOT EXISTS testcase_steps (
  id              SERIAL PRIMARY KEY,
  testcase_id     INTEGER NOT NULL REFERENCES testcases(id) ON DELETE CASCADE,
  step_no         INTEGER NOT NULL,
  action          TEXT NOT NULL,
  expected_result TEXT NOT NULL,
  UNIQUE (testcase_id, step_no)
);

-- ============================================================================
-- Test runs
-- ============================================================================
CREATE TABLE IF NOT EXISTS test_runs (
  id           SERIAL PRIMARY KEY,
  project_id   INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  triggered_by INTEGER REFERENCES users(id),
  started_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at  TIMESTAMPTZ
);

-- ============================================================================
-- Test executions
-- ============================================================================
CREATE TABLE IF NOT EXISTS test_executions (
  id           SERIAL PRIMARY KEY,
  test_run_id  INTEGER NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
  testcase_id  INTEGER NOT NULL REFERENCES testcases(id) ON DELETE CASCADE,
  executed_by  INTEGER REFERENCES users(id),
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

CREATE INDEX IF NOT EXISTS idx_testcases_test_case_id
  ON testcases (test_case_id);
