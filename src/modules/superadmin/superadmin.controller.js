const superadminService = require('./superadmin.service');

// Dashboard
exports.getDashboard = async (req, res) => {
  try {
    const stats = await superadminService.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Users
exports.getAllUsers = async (req, res) => {
  try {
    console.log('📥 GET /superadmin/users - Query params:', req.query);
    console.log('👤 Request user:', req.user.id, req.user.email);
    
    const { limit, offset, search, role } = req.query;
    const result = await superadminService.getAllUsers({
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      search,
      role,
    });
    
    console.log('📤 Sending response:');
    console.log('  Total users:', result.total);
    console.log('  Users count:', result.users.length);
    console.log('  Users:', JSON.stringify(result.users.map(u => ({ id: u.id, email: u.email })), null, 2));
    
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const user = await superadminService.createUser(req.body, req.user.id, req);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await superadminService.updateUser(req.params.id, req.body, req.user.id);
    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await superadminService.deleteUser(req.params.id, req.user.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.assignRole = async (req, res) => {
  try {
    const { userId, roleId } = req.body;
    const result = await superadminService.assignRole(userId, roleId, req.user.id);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error assigning role:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.removeRole = async (req, res) => {
  try {
    const { userId, roleId } = req.body;
    const result = await superadminService.removeRole(userId, roleId, req.user.id);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error removing role:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

// Roles
exports.getAllRoles = async (req, res) => {
  try {
    const roles = await superadminService.getAllRoles();
    res.json({ success: true, data: roles });
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRoleWithModules = async (req, res) => {
  try {
    const { roleId } = req.params;
    const role = await superadminService.getRoleWithModules(parseInt(roleId));
    res.json({ success: true, data: role });
  } catch (error) {
    console.error('Error fetching role:', error);
    res.status(404).json({ success: false, message: error.message });
  }
};

exports.createRole = async (req, res) => {
  try {
    const role = await superadminService.createRole(req.body, req.user.id);
    res.status(201).json({ success: true, data: role });
  } catch (error) {
    console.error('Error creating role:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateRole = async (req, res) => {
  try {
    const role = await superadminService.updateRole(req.params.id, req.body, req.user.id);
    res.json({ success: true, data: role });
  } catch (error) {
    console.error('Error updating role:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteRole = async (req, res) => {
  try {
    await superadminService.deleteRole(req.params.id, req.user.id);
    res.json({ success: true, message: 'Role deleted successfully' });
  } catch (error) {
    console.error('Error deleting role:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

// Permissions
exports.getAllPermissions = async (req, res) => {
  try {
    const permissions = await superadminService.getAllPermissions();
    res.json({ success: true, data: permissions });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.assignPermission = async (req, res) => {
  try {
    const { roleId, permissionId } = req.body;
    const result = await superadminService.assignPermission(roleId, permissionId, req.user.id);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error assigning permission:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.removePermission = async (req, res) => {
  try {
    const { roleId, permissionId } = req.body;
    const result = await superadminService.removePermission(roleId, permissionId, req.user.id);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error removing permission:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

// Alternative endpoints with path parameters
exports.assignPermissionsToRole = async (req, res) => {
  try {
    const { roleId } = req.params;
    const { permissionIds } = req.body; // Array of permission IDs

    if (!Array.isArray(permissionIds)) {
      return res.status(400).json({ 
        success: false, 
        message: 'permissionIds must be an array' 
      });
    }

    const results = [];
    for (const permissionId of permissionIds) {
      try {
        const result = await superadminService.assignPermission(
          parseInt(roleId), 
          permissionId, 
          req.user.id
        );
        results.push(result);
      } catch (err) {
        console.error(`Failed to assign permission ${permissionId}:`, err.message);
      }
    }

    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error assigning permissions:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.removePermissionFromRole = async (req, res) => {
  try {
    const { roleId, permissionId } = req.params;
    const result = await superadminService.removePermission(
      parseInt(roleId), 
      parseInt(permissionId), 
      req.user.id
    );
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error removing permission:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

// Module Access Management
exports.assignModulesToRole = async (req, res) => {
  try {
    const { roleId } = req.params;
    const { moduleIds } = req.body;

    if (!Array.isArray(moduleIds)) {
      return res.status(400).json({ 
        success: false, 
        message: 'moduleIds must be an array' 
      });
    }

    const result = await superadminService.assignModulesToRole(
      parseInt(roleId),
      moduleIds,
      req.user.id
    );

    res.json({ 
      success: true, 
      data: result,
      message: `${moduleIds.length} modules assigned to role`
    });
  } catch (error) {
    console.error('Error assigning modules:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getRoleModules = async (req, res) => {
  try {
    const { roleId } = req.params;
    const modules = await superadminService.getRoleModules(parseInt(roleId));
    
    res.json({ 
      success: true, 
      data: { 
        roleId: parseInt(roleId),
        modules
      }
    });
  } catch (error) {
    console.error('Error fetching role modules:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.removeModuleFromRole = async (req, res) => {
  try {
    const { roleId, moduleId } = req.params;
    await superadminService.removeModuleFromRole(
      parseInt(roleId), 
      parseInt(moduleId), 
      req.user.id
    );
    res.json({ 
      success: true, 
      message: 'Module removed from role'
    });
  } catch (error) {
    console.error('Error removing module:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

// Audit Logs
exports.getAuditLogs = async (req, res) => {
  try {
    const { userId, resourceType, action, limit, offset } = req.query;
    const result = await superadminService.getAuditLogs({
      userId,
      resourceType,
      action,
      limit: parseInt(limit) || 100,
      offset: parseInt(offset) || 0,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Modules
exports.getAllModules = async (req, res) => {
  try {
    const { limit, offset, projectId, search } = req.query;
    const result = await superadminService.getAllModules({
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      projectId,
      search,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Test Cases
exports.getAllTestcases = async (req, res) => {
  try {
    const { limit, offset, projectId, moduleId, status } = req.query;
    const result = await superadminService.getAllTestcases({
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      projectId,
      moduleId,
      status,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching testcases:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Defects
exports.getAllDefects = async (req, res) => {
  try {
    const { limit, offset, projectId, status, severity } = req.query;
    const result = await superadminService.getAllDefects({
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      projectId,
      status,
      severity,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching defects:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Courses CRUD
exports.getAllCoursesAdmin = async (req, res) => {
  try {
    console.log('📥 GET /superadmin/courses - Query params:', req.query);
    
    const { limit, offset, search, status } = req.query;
    const result = await superadminService.getAllCoursesAdmin({
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      search,
      status,
    });
    
    console.log('📤 Sending response with', result.total, 'courses');
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Error fetching courses:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const course = await superadminService.createCourse(req.body, req.user.id);
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await superadminService.updateCourse(req.params.id, req.body, req.user.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const deleted = await superadminService.deleteCourse(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleCourseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const course = await superadminService.updateCourse(id, { status }, req.user.id);
    
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    res.json({ success: true, data: course, message: `Course status updated to ${status}` });
  } catch (error) {
    console.error('Error toggling course status:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};
