-- Migration: Add Role-Based Access Control (RBAC) system

BEGIN;

-- ============================================================================
-- Roles table
-- ============================================================================
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  level INTEGER NOT NULL DEFAULT 0, -- hierarchy level (higher = more permissions)
  is_system_role BOOLEAN DEFAULT false, -- system roles cannot be deleted
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Permissions table
-- ============================================================================
CREATE TABLE IF NOT EXISTS permissions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL, -- e.g., 'projects:create', 'defects:delete'
  resource VARCHAR(50) NOT NULL, -- 'projects', 'modules', 'testcases', 'defects', 'users'
  action VARCHAR(50) NOT NULL, -- 'create', 'read', 'update', 'delete', 'execute', 'assign'
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Role-Permission mapping (many-to-many)
-- ============================================================================
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (role_id, permission_id)
);

-- ============================================================================
-- User-Role mapping (many-to-many) - users can have multiple roles
-- ============================================================================
CREATE TABLE IF NOT EXISTS user_roles (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  assigned_by INTEGER REFERENCES users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

-- ============================================================================
-- Audit Logs - track all important actions
-- ============================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL, -- 'user_created', 'role_assigned', 'project_deleted', etc.
  resource_type VARCHAR(50), -- 'user', 'project', 'role', etc.
  resource_id INTEGER,
  old_value JSONB, -- snapshot before change
  new_value JSONB, -- snapshot after change
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Insert default system roles
-- ============================================================================
INSERT INTO roles (name, description, level, is_system_role) VALUES
  ('SUPERADMIN', 'Full system access - can manage everything', 100, true),
  ('ADMIN', 'Organization admin - can manage users and projects', 80, true),
  ('PROJECT_MANAGER', 'Can create and manage projects', 60, true),
  ('LEAD_TESTER', 'Can manage test cases and assign tasks', 40, true),
  ('TESTER', 'Can create and execute test cases', 20, true),
  ('DEVELOPER', 'Can view defects and test results', 10, true),
  ('VIEWER', 'Read-only access', 5, true)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- Insert default permissions
-- ============================================================================
INSERT INTO permissions (name, resource, action, description) VALUES
  -- Projects
  ('projects:create', 'projects', 'create', 'Create new projects'),
  ('projects:read', 'projects', 'read', 'View projects'),
  ('projects:update', 'projects', 'update', 'Edit project details'),
  ('projects:delete', 'projects', 'delete', 'Delete projects'),
  
  -- Modules
  ('modules:create', 'modules', 'create', 'Create new modules'),
  ('modules:read', 'modules', 'read', 'View modules'),
  ('modules:update', 'modules', 'update', 'Edit modules'),
  ('modules:delete', 'modules', 'delete', 'Delete modules'),
  
  -- Test Cases
  ('testcases:create', 'testcases', 'create', 'Create test cases'),
  ('testcases:read', 'testcases', 'read', 'View test cases'),
  ('testcases:update', 'testcases', 'update', 'Edit test cases'),
  ('testcases:delete', 'testcases', 'delete', 'Delete test cases'),
  ('testcases:execute', 'testcases', 'execute', 'Execute test cases'),
  
  -- Defects
  ('defects:create', 'defects', 'create', 'Create defects'),
  ('defects:read', 'defects', 'read', 'View defects'),
  ('defects:update', 'defects', 'update', 'Edit defects'),
  ('defects:delete', 'defects', 'delete', 'Delete defects'),
  ('defects:assign', 'defects', 'assign', 'Assign defects to users'),
  
  -- Users
  ('users:create', 'users', 'create', 'Create new users'),
  ('users:read', 'users', 'read', 'View user details'),
  ('users:update', 'users', 'update', 'Edit user details'),
  ('users:delete', 'users', 'delete', 'Delete users'),
  ('users:assign_roles', 'users', 'assign_roles', 'Assign roles to users'),
  
  -- Roles
  ('roles:create', 'roles', 'create', 'Create new roles'),
  ('roles:read', 'roles', 'read', 'View roles'),
  ('roles:update', 'roles', 'update', 'Edit roles'),
  ('roles:delete', 'roles', 'delete', 'Delete roles'),
  ('roles:assign_permissions', 'roles', 'assign_permissions', 'Assign permissions to roles'),
  
  -- System
  ('system:view_logs', 'system', 'view_logs', 'View audit logs'),
  ('system:manage', 'system', 'manage', 'Manage system settings')
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- Assign permissions to roles
-- ============================================================================

-- SUPERADMIN gets ALL permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'SUPERADMIN'
ON CONFLICT DO NOTHING;

-- ADMIN gets most permissions except system management
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'ADMIN'
  AND p.name NOT LIKE 'system:%'
  AND p.name NOT IN ('roles:delete', 'users:delete')
ON CONFLICT DO NOTHING;

-- PROJECT_MANAGER permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'PROJECT_MANAGER'
  AND p.resource IN ('projects', 'modules', 'testcases', 'defects')
  AND p.action IN ('create', 'read', 'update', 'assign')
ON CONFLICT DO NOTHING;

-- LEAD_TESTER permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'LEAD_TESTER'
  AND p.resource IN ('testcases', 'defects')
ON CONFLICT DO NOTHING;

-- TESTER permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'TESTER'
  AND p.resource IN ('testcases', 'defects')
  AND p.action IN ('create', 'read', 'update', 'execute')
ON CONFLICT DO NOTHING;

-- DEVELOPER permissions (read-only + create defects)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'DEVELOPER'
  AND (
    (p.resource = 'defects' AND p.action IN ('create', 'read', 'update'))
    OR (p.resource IN ('projects', 'testcases') AND p.action = 'read')
  )
ON CONFLICT DO NOTHING;

-- VIEWER permissions (read-only)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'VIEWER'
  AND p.action = 'read'
ON CONFLICT DO NOTHING;

-- ============================================================================
-- Create indexes
-- ============================================================================
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);

COMMIT;

-- Show summary
SELECT 'RBAC System Created Successfully' as info;
SELECT COUNT(*) || ' roles created' FROM roles;
SELECT COUNT(*) || ' permissions created' FROM permissions;
SELECT COUNT(*) || ' role-permission mappings created' FROM role_permissions;
