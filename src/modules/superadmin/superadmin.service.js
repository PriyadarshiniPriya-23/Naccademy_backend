const { User, Role, Permission, AuditLog, Project, Module, Testcase, Defect, sequelize } = require('../../models');
const bcrypt = require('bcryptjs');

/**
 * Get dashboard statistics
 */
async function getDashboardStats() {
  console.log('📊 Fetching dashboard stats...');
  
  const [
    totalUsers,
    totalProjects,
    totalModules,
    totalTestcases,
    totalDefects,
    activeUsers,
  ] = await Promise.all([
    User.count(),
    Project.count(),
    Module.count(),
    Testcase.count(),
    Defect.count(),
    User.count({
      where: {
        updated_at: {
          [sequelize.Sequelize.Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ]);

  console.log('📈 Counts:', { totalUsers, totalProjects, totalModules, totalTestcases, totalDefects });

  // Get users by role
  const usersByRole = await sequelize.query(
    `
    SELECT r.name as role, COUNT(DISTINCT ur.user_id) as count
    FROM roles r
    LEFT JOIN user_roles ur ON r.id = ur.role_id
    GROUP BY r.id, r.name
    ORDER BY r.level DESC
    `,
    { type: sequelize.QueryTypes.SELECT }
  );

  // Get recent activity
  const recentActivity = await AuditLog.findAll({
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
    order: [['created_at', 'DESC']],
    limit: 10,
  });

  return {
    overview: {
      totalUsers,
      activeUsers,
      totalProjects,
      totalModules,
      totalTestcases,
      totalDefects,
    },
    usersByRole,
    recentActivity,
  };
}

/**
 * Get all users with their roles
 */
async function getAllUsers({ limit = 50, offset = 0, search, role }) {
  console.log('🔍 Getting all users with params:', { limit, offset, search, role });

  const where = {};

  if (search) {
    where[sequelize.Sequelize.Op.or] = [
      { name: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
      { email: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
    ];
  }

  const include = [
    {
      model: Role,
      as: 'roles',
      attributes: ['id', 'name', 'description', 'level'],
      through: { attributes: [] },
      required: false,
    },
  ];

  if (role) {
    include[0].where = { name: role };
    include[0].required = true;
  }

  try {
    const { count, rows } = await User.findAndCountAll({
      where,
      include,
      attributes: { exclude: ['password_hash'] },
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    console.log('✅ Found users:', count);
    
    // Serialize users to plain objects
    const users = rows.map(user => {
      const userData = user.toJSON();
      console.log('User data:', userData.id, userData.email, 'Roles:', userData.roles?.length || 0);
      return userData;
    });

    console.log('📦 Returning:', { total: count, usersCount: users.length });

    return {
      users,
      total: count,
      limit,
      offset,
    };
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    throw error;
  }
}

/**
 * Create new user
 */
async function createUser({ name, email, password, roleIds }, adminId) {
  if (!name || !email || !password) {
    throw new Error('Name, email, and password are required');
  }

  // Check if user exists
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password_hash: passwordHash,
    role: 'TESTER', // Legacy field
  });

  // Assign roles
  if (roleIds && roleIds.length > 0) {
    const roles = await Role.findAll({ where: { id: roleIds } });
    await user.setRoles(roles);
  }

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'user_created',
    resource_type: 'user',
    resource_id: user.id,
    new_value: { name, email, roleIds },
  });

  return user;
}

/**
 * Update user
 */
async function updateUser(userId, { name, email, roleIds }, adminId) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const oldValue = { name: user.name, email: user.email };

  if (name) user.name = name;
  if (email) user.email = email;

  await user.save();

  // Update roles
  if (roleIds !== undefined) {
    const roles = await Role.findAll({ where: { id: roleIds } });
    await user.setRoles(roles);
  }

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'user_updated',
    resource_type: 'user',
    resource_id: user.id,
    old_value: oldValue,
    new_value: { name, email, roleIds },
  });

  return user;
}

/**
 * Delete user
 */
async function deleteUser(userId, adminId) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }

  // Audit log before deletion
  await AuditLog.create({
    user_id: adminId,
    action: 'user_deleted',
    resource_type: 'user',
    resource_id: user.id,
    old_value: { name: user.name, email: user.email },
  });

  await user.destroy();
  return true;
}

/**
 * Assign role to user
 */
async function assignRole(userId, roleId, adminId) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  await user.addRole(role);

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'role_assigned',
    resource_type: 'user',
    resource_id: user.id,
    new_value: { roleId, roleName: role.name },
  });

  return { user, role };
}

/**
 * Remove role from user
 */
async function removeRole(userId, roleId, adminId) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  await user.removeRole(role);

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'role_removed',
    resource_type: 'user',
    resource_id: user.id,
    old_value: { roleId, roleName: role.name },
  });

  return { user, role };
}

/**
 * Get all roles with permissions and assigned modules
 */
async function getAllRoles() {
  console.log('📋 getAllRoles called');
  
  const roles = await Role.findAll({
    include: [
      {
        model: Permission,
        as: 'permissions',
        through: { attributes: [] },
      },
    ],
    order: [['level', 'DESC']],
  });

  // Get role-module mappings
  const [roleModuleMappings] = await sequelize.query(`
    SELECT role_id, module_id
    FROM role_module_access
  `);

  console.log('🔗 All role-module mappings:', roleModuleMappings);

  const { Module, Project } = require('../../models');
  const allModules = await Module.findAll({
    attributes: ['id', 'name', 'project_id'],
    include: [
      {
        model: Project,
        as: 'project',
        attributes: ['id', 'name', 'project_code'],
      },
    ],
  });

  const rolesWithModules = roles.map((role) => {
    const roleData = role.toJSON();
    
    // Get modules assigned to this role
    const assignedModuleIds = roleModuleMappings
      .filter((rm) => rm.role_id === role.id)
      .map((rm) => rm.module_id);

    console.log(`📌 Role ${role.name} (ID: ${role.id}) - Assigned module IDs:`, assignedModuleIds);

    // Check if role has module permissions
    const hasModuleAccess = roleData.permissions.some(
      (p) => p.resource === 'modules' && ['read', 'create', 'update'].includes(p.action)
    );

    // If specific modules are assigned, use only those
    // Otherwise, if role has module permissions and NO specific assignments, show all modules
    if (assignedModuleIds.length > 0) {
      // Use only assigned modules
      roleData.modules = allModules
        .filter((m) => assignedModuleIds.includes(m.id))
        .map((m) => ({
          id: m.id,
          name: m.name,
          project_id: m.project_id,
          project_name: m.project?.name,
          project_code: m.project?.project_code,
        }));
      console.log(`  ✅ Using ${roleData.modules.length} assigned modules`);
    } else if (hasModuleAccess) {
      // Has permission but no specific assignments - show all modules
      roleData.modules = allModules.map((m) => ({
        id: m.id,
        name: m.name,
        project_id: m.project_id,
        project_name: m.project?.name,
        project_code: m.project?.project_code,
      }));
      console.log(`  ✅ No specific assignments, showing all ${roleData.modules.length} modules (has module permissions)`);
    } else {
      // No permissions and no assignments
      roleData.modules = [];
      console.log(`  ⚠️ No modules (no permissions and no assignments)`);
    }

    const resourcesAllowed = new Set();
    roleData.permissions.forEach((perm) => {
      resourcesAllowed.add(perm.resource);
    });
    roleData.allowedResources = Array.from(resourcesAllowed);
    
    return roleData;
  });

  return rolesWithModules;
}

/**
 * Create new role
 */
async function createRole({ name, description, level, permissionIds }, adminId) {
  if (!name) {
    throw new Error('Role name is required');
  }

  const role = await Role.create({
    name,
    description: description || null,
    level: level || 0,
    is_system_role: false,
  });

  // Assign permissions
  if (permissionIds && permissionIds.length > 0) {
    const permissions = await Permission.findAll({ where: { id: permissionIds } });
    await role.setPermissions(permissions);
  }

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'role_created',
    resource_type: 'role',
    resource_id: role.id,
    new_value: { name, description, level, permissionIds },
  });

  return role;
}

/**
 * Update role
 */
async function updateRole(roleId, { name, description, level, permissionIds }, adminId) {
  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  if (role.is_system_role && name) {
    throw new Error('Cannot rename system roles');
  }

  const oldValue = { name: role.name, description: role.description, level: role.level };

  if (name) role.name = name;
  if (description !== undefined) role.description = description;
  if (level !== undefined) role.level = level;

  await role.save();

  // Update permissions
  if (permissionIds !== undefined) {
    const permissions = await Permission.findAll({ where: { id: permissionIds } });
    await role.setPermissions(permissions);
  }

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'role_updated',
    resource_type: 'role',
    resource_id: role.id,
    old_value: oldValue,
    new_value: { name, description, level, permissionIds },
  });

  return role;
}

/**
 * Delete role
 */
async function deleteRole(roleId, adminId) {
  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  if (role.is_system_role) {
    throw new Error('Cannot delete system roles');
  }

  // Audit log before deletion
  await AuditLog.create({
    user_id: adminId,
    action: 'role_deleted',
    resource_type: 'role',
    resource_id: role.id,
    old_value: { name: role.name, description: role.description },
  });

  await role.destroy();
  return true;
}

/**
 * Get all permissions
 */
async function getAllPermissions() {
  const permissions = await Permission.findAll({
    order: [
      ['resource', 'ASC'],
      ['action', 'ASC'],
    ],
  });

  // Group by resource
  const grouped = permissions.reduce((acc, perm) => {
    if (!acc[perm.resource]) {
      acc[perm.resource] = [];
    }
    acc[perm.resource].push(perm);
    return acc;
  }, {});

  return { permissions, grouped };
}

/**
 * Assign permission to role
 */
async function assignPermission(roleId, permissionId, adminId) {
  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  const permission = await Permission.findByPk(permissionId);
  if (!permission) {
    throw new Error('Permission not found');
  }

  await role.addPermission(permission);

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'permission_assigned',
    resource_type: 'role',
    resource_id: role.id,
    new_value: { permissionId, permissionName: permission.name },
  });

  return { role, permission };
}

/**
 * Remove permission from role
 */
async function removePermission(roleId, permissionId, adminId) {
  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  const permission = await Permission.findByPk(permissionId);
  if (!permission) {
    throw new Error('Permission not found');
  }

  await role.removePermission(permission);

  // Audit log
  await AuditLog.create({
    user_id: adminId,
    action: 'permission_removed',
    resource_type: 'role',
    resource_id: role.id,
    old_value: { permissionId, permissionName: permission.name },
  });

  return { role, permission };
}

/**
 * Get audit logs with better formatting
 */
async function getAuditLogs({ userId, resourceType, action, limit = 100, offset = 0 }) {
  const where = {};

  if (userId) where.user_id = userId;
  if (resourceType) where.resource_type = resourceType;
  if (action) where.action = action;

  const { count, rows: logs } = await AuditLog.findAndCountAll({
    where,
    include: [{ 
      model: User, 
      as: 'user', 
      attributes: ['id', 'name', 'email'] 
    }],
    order: [['created_at', 'DESC']],
    limit,
    offset,
  });

  // Format logs for better readability
  const formattedLogs = logs.map(log => {
    const logData = log.toJSON();
    
    return {
      id: logData.id,
      action: formatAction(logData.action),
      actionType: logData.action,
      performedBy: {
        id: logData.user?.id,
        name: logData.user?.name || 'System',
        email: logData.user?.email || 'system@app.com',
      },
      target: formatTarget(logData),
      resourceType: logData.resource_type || 'system',
      resourceId: logData.resource_id,
      changes: formatChanges(logData.old_value, logData.new_value),
      ipAddress: logData.ip_address,
      userAgent: logData.user_agent,
      timestamp: logData.created_at,
      formattedTime: formatTimestamp(logData.created_at),
    };
  });

  return {
    logs: formattedLogs,
    total: count,
    limit,
    offset,
  };
}

/**
 * Format action name to be more readable
 */
function formatAction(action) {
  const actionMap = {
    'user_created': 'User Created',
    'user_updated': 'User Updated',
    'user_deleted': 'User Deleted',
    'role_assigned': 'Role Assigned',
    'role_removed': 'Role Removed',
    'role_created': 'Role Created',
    'role_updated': 'Role Updated',
    'role_deleted': 'Role Deleted',
    'permission_assigned': 'Permission Assigned',
    'permission_removed': 'Permission Removed',
    'modules_assigned_to_role': 'Modules Assigned to Role',
    'module_removed_from_role': 'Module Removed from Role',
    'course_updated': 'Course Updated',
    'course_deleted': 'Course Deleted',
    'project_created': 'Project Created',
    'project_updated': 'Project Updated',
    'project_deleted': 'Project Deleted',
  };
  
  return actionMap[action] || action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Format target information
 */
function formatTarget(log) {
  const { resource_type, resource_id, new_value, old_value } = log;
  
  if (!resource_type || !resource_id) {
    return 'System';
  }

  // Try to extract meaningful target name from new_value or old_value
  let targetName = `${resource_type} #${resource_id}`;
  
  if (new_value) {
    if (new_value.name) targetName = new_value.name;
    else if (new_value.title) targetName = new_value.title;
    else if (new_value.email) targetName = new_value.email;
    else if (new_value.roleName) targetName = new_value.roleName;
  } else if (old_value) {
    if (old_value.name) targetName = old_value.name;
    else if (old_value.title) targetName = old_value.title;
    else if (old_value.email) targetName = old_value.email;
  }
  
  return targetName;
}

/**
 * Format changes for display
 */
function formatChanges(oldValue, newValue) {
  if (!oldValue && !newValue) return null;
  
  const changes = [];
  
  if (newValue && typeof newValue === 'object') {
    Object.keys(newValue).forEach(key => {
      const oldVal = oldValue?.[key];
      const newVal = newValue[key];
      
      if (oldVal !== newVal && key !== 'updated_at' && key !== 'password_hash') {
        changes.push({
          field: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          from: oldVal || '(empty)',
          to: newVal || '(empty)',
        });
      }
    });
  }
  
  return changes.length > 0 ? changes : null;
}

/**
 * Format timestamp to readable format
 */
function formatTimestamp(timestamp) {
  if (!timestamp) return 'Unknown';
  
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Invalid Date';
  
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  };
  
  return date.toLocaleString('en-US', options);
}

/**
 * Get all modules across all projects (superadmin)
 */
async function getAllModules({ limit = 50, offset = 0, projectId, search }) {
  const { Module, Project } = require('../../models');
  
  console.log('🔍 Getting all modules with params:', { limit, offset, projectId, search });

  const where = {};

  if (projectId) {
    where.project_id = projectId;
  }

  if (search) {
    where[sequelize.Sequelize.Op.or] = [
      { name: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
      { description: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
    ];
  }

  try {
    const { count, rows: modules } = await Module.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'project_code', 'status'],
        },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    console.log('✅ Found modules:', count);

    const modulesData = modules.map((module) => module.toJSON());

    return {
      modules: modulesData,
      total: count,
      limit,
      offset,
    };
  } catch (error) {
    console.error('❌ Error fetching modules:', error);
    throw error;
  }
}

/**
 * Get all test cases across all projects (superadmin)
 */
async function getAllTestcases({ limit = 50, offset = 0, projectId, moduleId, status }) {
  const { Testcase, Module, Project } = require('../../models');
  
  console.log('🔍 Getting all testcases with params:', { limit, offset, projectId, moduleId, status });

  const where = {};

  if (projectId) where.project_id = projectId;
  if (moduleId) where.module_id = moduleId;
  if (status) where.status = status;

  try {
    const { count, rows: testcases } = await Testcase.findAndCountAll({
      where,
      include: [
        {
          model: Module,
          as: 'module',
          attributes: ['id', 'name'],
        },
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'project_code'],
        },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    console.log('✅ Found testcases:', count);

    return {
      testcases,
      total: count,
      limit,
      offset,
    };
  } catch (error) {
    console.error('❌ Error fetching testcases:', error);
    throw error;
  }
}

/**
 * Get all defects across all projects (superadmin)
 */
async function getAllDefects({ limit = 50, offset = 0, projectId, status, severity }) {
  const { Defect, Module, Project, User } = require('../../models');
  
  console.log('🔍 Getting all defects with params:', { limit, offset, projectId, status, severity });

  const where = {};

  if (projectId) where.project_id = projectId;
  if (status) where.status = status;
  if (severity) where.severity = severity;

  try {
    const { count, rows: defects } = await Defect.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'name', 'project_code'],
        },
        {
          model: Module,
          as: 'module',
          attributes: ['id', 'name'],
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: User,
          as: 'assignee',
          attributes: ['id', 'name', 'email'],
        },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    console.log('✅ Found defects:', count);

    return {
      defects,
      total: count,
      limit,
      offset,
    };
  } catch (error) {
    console.error('❌ Error fetching defects:', error);
    throw error;
  }
}

/**
 * Get role with modules
 */
async function getRoleWithModules(roleId) {
  const role = await Role.findByPk(roleId, {
    include: [
      {
        model: Permission,
        as: 'permissions',
        through: { attributes: [] },
      },
    ],
  });

  if (!role) {
    throw new Error('Role not found');
  }

  const { Module } = require('../../models');
  const allModules = await Module.findAll({
    attributes: ['id', 'name', 'project_id'],
    include: [
      {
        model: require('../../models').Project,
        as: 'project',
        attributes: ['id', 'name', 'project_code'],
      },
    ],
  });

  const roleData = role.toJSON();

  // Check if role has module permissions
  const hasModuleAccess = roleData.permissions.some(
    (p) => p.resource === 'modules' && ['read', 'create', 'update'].includes(p.action)
  );

  roleData.modules = hasModuleAccess ? allModules.map((m) => ({
    id: m.id,
    name: m.name,
    project_id: m.project_id,
    project_name: m.project?.name,
    project_code: m.project?.project_code,
  })) : [];

  return roleData;
}

/**
 * Assign modules to role
 */
async function assignModulesToRole(roleId, moduleIds, adminId) {
  console.log('🔧 assignModulesToRole called with:');
  console.log('  roleId:', roleId);
  console.log('  moduleIds:', moduleIds);
  console.log('  moduleIds type:', typeof moduleIds);
  console.log('  moduleIds length:', moduleIds?.length);
  console.log('  adminId:', adminId);

  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  console.log('✅ Role found:', role.name);

  // Delete existing mappings
  const deleteResult = await sequelize.query(
    'DELETE FROM role_module_access WHERE role_id = :roleId',
    { replacements: { roleId } }
  );
  console.log('🗑️ Deleted old mappings:', deleteResult);

  // Insert new mappings
  if (moduleIds && moduleIds.length > 0) {
    console.log('➕ Inserting new mappings for modules:', moduleIds);
    const values = moduleIds.map((moduleId) => `(${roleId}, ${moduleId})`).join(',');
    const insertQuery = `INSERT INTO role_module_access (role_id, module_id) VALUES ${values}`;
    console.log('📝 Insert query:', insertQuery);
    
    await sequelize.query(insertQuery);
    console.log('✅ Inserted new mappings');
  } else {
    console.log('⚠️ No modules to insert');
  }

  // Verify what's in the database
  const [verifyResult] = await sequelize.query(
    'SELECT * FROM role_module_access WHERE role_id = :roleId',
    { replacements: { roleId } }
  );
  console.log('🔍 Current mappings in DB:', verifyResult);

  // Audit log
  const { AuditLog } = require('../../models');
  await AuditLog.create({
    user_id: adminId,
    action: 'modules_assigned_to_role',
    resource_type: 'role',
    resource_id: roleId,
    new_value: { roleId, moduleIds },
  });

  return { role, moduleIds };
}

/**
 * Get modules assigned to a role
 */
async function getRoleModules(roleId) {
  const [modules] = await sequelize.query(`
    SELECT m.id, m.name, m.project_id, p.name as project_name, p.project_code
    FROM role_module_access rma
    JOIN modules m ON rma.module_id = m.id
    JOIN projects p ON m.project_id = p.id
    WHERE rma.role_id = :roleId
    ORDER BY p.name, m.name
  `, {
    replacements: { roleId },
  });

  return modules;
}

/**
 * Remove a single module from role
 */
async function removeModuleFromRole(roleId, moduleId, adminId) {
  const role = await Role.findByPk(roleId);
  if (!role) {
    throw new Error('Role not found');
  }

  await sequelize.query(
    'DELETE FROM role_module_access WHERE role_id = :roleId AND module_id = :moduleId',
    { replacements: { roleId, moduleId } }
  );

  // Audit log
  const { AuditLog } = require('../../models');
  await AuditLog.create({
    user_id: adminId,
    action: 'module_removed_from_role',
    resource_type: 'role',
    resource_id: roleId,
    old_value: { roleId, moduleId },
  });

  return true;
}

/**
 * Get all courses (superadmin)
 */
async function getAllCoursesAdmin({ limit = 50, offset = 0, search, status }) {
  console.log('📚 getAllCoursesAdmin called with:', { limit, offset, search, status });
  
  try {
    const { Course, User } = require('../../models');
    const where = {};

    if (status) where.status = status;
    if (search) {
      where[sequelize.Sequelize.Op.or] = [
        { title: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
        { description: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows: courses } = await Course.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'instructor',
          attributes: ['id', 'name', 'email'],
          required: false,
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'],
          required: false,
        },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    console.log('✅ Found courses:', count);

    return {
      courses,
      total: count,
      limit,
      offset,
    };
  } catch (error) {
    console.error('❌ Error in getAllCoursesAdmin:', error);
    throw error;
  }
}

/**
 * Create course (superadmin)
 */
async function createCourse(data, createdBy) {
  const { Course } = require('../../models');
  
  const {
    title,
    description,
    domain,
    batchType,
    learningMode,
    packageType,
    price,
    duration,
    instructorId,
    thumbnailUrl,
  } = data;

  if (!title) throw new Error('Title is required');

  const course = await Course.create({
    title,
    description: description || null,
    domain: domain || null,
    batch_type: batchType || null,
    learning_mode: learningMode || null,
    package: packageType || null,
    price: price || null,
    duration: duration || null,
    instructor_id: instructorId || null,
    thumbnail_url: thumbnailUrl || null,
    created_by: createdBy,
    status: 'ACTIVE',
  });

  return course.toJSON();
}

/**
 * Update course (superadmin)
 */
async function updateCourse(id, data, userId) {
  const { Course } = require('../../models');
  
  const course = await Course.findByPk(id);
  if (!course) return null;

  const allowedFields = {
    title: 'title',
    description: 'description',
    domain: 'domain',
    batchType: 'batch_type',
    learningMode: 'learning_mode',
    packageType: 'package',
    price: 'price',
    duration: 'duration',
    instructorId: 'instructor_id',
    thumbnailUrl: 'thumbnail_url',
    status: 'status',
    rating: 'rating',
    totalReviews: 'total_reviews',
  };

  const updates = {};
  for (const [key, value] of Object.entries(data)) {
    if (allowedFields[key] && value !== undefined) {
      updates[allowedFields[key]] = value;
    }
  }

  if (Object.keys(updates).length === 0) {
    return course.toJSON();
  }

  updates.updated_at = new Date();
  
  // Audit log
  const { AuditLog } = require('../../models');
  await AuditLog.create({
    user_id: userId,
    action: 'course_updated',
    resource_type: 'course',
    resource_id: course.id,
    new_value: updates,
  });

  await course.update(updates);
  return course.toJSON();
}

/**
 * Delete course (superadmin)
 */
async function deleteCourse(id, userId) {
  const { Course, AuditLog } = require('../../models');
  
  const course = await Course.findByPk(id);
  if (!course) return false;

  // Audit log
  await AuditLog.create({
    user_id: userId,
    action: 'course_deleted',
    resource_type: 'course',
    resource_id: course.id,
    old_value: { title: course.title },
  });

  await course.destroy();
  return true;
}

module.exports = {
  getDashboardStats,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  assignRole,
  removeRole,
  getAllRoles,
  createRole,
  updateRole,
  deleteRole,
  getAllPermissions,
  assignPermission,
  removePermission,
  getAuditLogs,
  getAllModules,
  getAllTestcases,
  getAllDefects,
  getRoleWithModules,
  assignModulesToRole,
  getRoleModules,
  removeModuleFromRole,
  getAllCoursesAdmin,
  createCourse,
  updateCourse,
  deleteCourse,
};
