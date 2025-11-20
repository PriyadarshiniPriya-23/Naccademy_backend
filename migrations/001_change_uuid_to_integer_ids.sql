-- Migration: Change UUID primary keys to auto-increment INTEGER IDs
-- This migration will:
-- 1. Drop all existing tables
-- 2. Create new tables with INTEGER IDs

BEGIN;

-- ============================================================================
-- Step 1: Drop all existing tables and constraints
-- ============================================================================

DROP TABLE IF EXISTS test_executions CASCADE;
DROP TABLE IF EXISTS test_runs CASCADE;
DROP TABLE IF EXISTS testcase_steps CASCADE;
DROP TABLE IF EXISTS testcases CASCADE;
DROP TABLE IF EXISTS modules CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop any leftover tables from previous migrations
DROP TABLE IF EXISTS test_executions_new CASCADE;
DROP TABLE IF EXISTS test_runs_new CASCADE;
DROP TABLE IF EXISTS testcase_steps_new CASCADE;
DROP TABLE IF EXISTS testcases_new CASCADE;
DROP TABLE IF EXISTS modules_new CASCADE;
DROP TABLE IF EXISTS projects_new CASCADE;
DROP TABLE IF EXISTS users_new CASCADE;

-- ============================================================================
-- Step 2: Create tables with INTEGER IDs
-- ============================================================================

-- Users table
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'TESTER',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  id              SERIAL PRIMARY KEY,
  project_code    TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  app_url_or_name TEXT,
  domain          TEXT,
  subdomain       TEXT,
  status          TEXT NOT NULL DEFAULT 'TODO',
  created_by      INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  description     TEXT,
  CONSTRAINT fk_projects_created_by 
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Modules table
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
  CONSTRAINT fk_modules_project_id 
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Testcases table
CREATE TABLE testcases (
  id                SERIAL PRIMARY KEY,
  module_id         INTEGER NOT NULL,
  title             TEXT NOT NULL,
  preconditions     TEXT,
  priority          TEXT NOT NULL DEFAULT 'MEDIUM',
  status            TEXT NOT NULL DEFAULT 'DRAFT',
  automation_status TEXT NOT NULL DEFAULT 'MANUAL',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  test_case_id      VARCHAR(50) UNIQUE,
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
  project_id        INTEGER,
  CONSTRAINT fk_testcases_module_id 
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
  CONSTRAINT fk_testcases_project_id 
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Testcase steps table
CREATE TABLE testcase_steps (
  id              SERIAL PRIMARY KEY,
  testcase_id     INTEGER NOT NULL,
  step_no         INTEGER NOT NULL,
  action          TEXT NOT NULL,
  expected_result TEXT NOT NULL,
  CONSTRAINT fk_testcase_steps_testcase_id 
    FOREIGN KEY (testcase_id) REFERENCES testcases(id) ON DELETE CASCADE,
  UNIQUE (testcase_id, step_no)
);

-- Test runs table
CREATE TABLE test_runs (
  id           SERIAL PRIMARY KEY,
  project_id   INTEGER NOT NULL,
  name         TEXT NOT NULL,
  triggered_by INTEGER,
  started_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at  TIMESTAMPTZ,
  CONSTRAINT fk_test_runs_project_id 
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_runs_triggered_by 
    FOREIGN KEY (triggered_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Test executions table
CREATE TABLE test_executions (
  id            SERIAL PRIMARY KEY,
  test_run_id   INTEGER NOT NULL,
  testcase_id   INTEGER NOT NULL,
  executed_by   INTEGER,
  status        TEXT NOT NULL DEFAULT 'NOT_EXECUTED',
  actual_result TEXT,
  executed_at   TIMESTAMPTZ,
  CONSTRAINT fk_test_executions_test_run_id 
    FOREIGN KEY (test_run_id) REFERENCES test_runs(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_executions_testcase_id 
    FOREIGN KEY (testcase_id) REFERENCES testcases(id) ON DELETE CASCADE,
  CONSTRAINT fk_test_executions_executed_by 
    FOREIGN KEY (executed_by) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (test_run_id, testcase_id)
);

-- ============================================================================
-- Step 3: Create indexes
-- ============================================================================

CREATE INDEX idx_modules_is_active ON modules (is_active);
CREATE INDEX idx_modules_project_id ON modules (project_id);
CREATE INDEX idx_testcases_module_id ON testcases (module_id);
CREATE INDEX idx_testcases_project_id ON testcases (project_id);
CREATE INDEX idx_testcases_test_case_id ON testcases (test_case_id);

COMMIT;

-- Show summary
SELECT 'Migration Complete - All tables recreated with INTEGER IDs' as info;
\dt
