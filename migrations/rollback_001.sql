-- Rollback migration: Change back to UUID primary keys
-- WARNING: This will lose data if new records were created after migration

BEGIN;

-- Drop the integer ID tables
DROP TABLE IF EXISTS test_executions CASCADE;
DROP TABLE IF EXISTS test_runs CASCADE;
DROP TABLE IF EXISTS testcase_steps CASCADE;
DROP TABLE IF EXISTS testcases CASCADE;
DROP TABLE IF EXISTS modules CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Recreate UUID tables (run the original schema.sql)

COMMIT;
