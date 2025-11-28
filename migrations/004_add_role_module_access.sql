-- Migration: Add role-module access control table
-- Date: 2024-11-21
-- Description: Allows fine-grained control over which roles can access which modules

BEGIN;

-- ============================================================================
-- Role-Module Access table
-- ============================================================================
CREATE TABLE IF NOT EXISTS role_module_access (
  id SERIAL PRIMARY KEY,
  role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (role_id, module_id)
);

-- Create indexes for better query performance
CREATE INDEX idx_role_module_access_role_id ON role_module_access(role_id);
CREATE INDEX idx_role_module_access_module_id ON role_module_access(module_id);

COMMIT;

SELECT 'Role-Module Access Control Table Created' as info;
