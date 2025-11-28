const express = require('express');
const router = express.Router();
const superadminController = require('./superadmin.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');
const { isSuperAdmin, hasAnyRole } = require('../../middleware/rbac.middleware');

// All superadmin routes require authentication and SUPERADMIN or ADMIN role
router.use(authenticateToken);
router.use(hasAnyRole('SUPERADMIN', 'ADMIN'));

// Dashboard
router.get('/dashboard', superadminController.getDashboard);
router.get('/stats', superadminController.getDashboard); // Alias for dashboard

// Users Management
router.get('/users', superadminController.getAllUsers);
router.post('/users', superadminController.createUser);
router.put('/users/:id', superadminController.updateUser);
router.delete('/users/:id', isSuperAdmin, superadminController.deleteUser); // Only SUPERADMIN can delete

// Role Assignment
router.post('/users/assign-role', superadminController.assignRole);
router.post('/users/remove-role', superadminController.removeRole);

// Data Management (All Projects)
router.get('/modules', superadminController.getAllModules);
router.get('/testcases', superadminController.getAllTestcases);
router.get('/defects', superadminController.getAllDefects);

// Courses Management
router.get('/courses', superadminController.getAllCoursesAdmin);
router.post('/courses', isSuperAdmin, superadminController.createCourse);
router.put('/courses/:id', isSuperAdmin, superadminController.updateCourse);
router.patch('/courses/:id/status', isSuperAdmin, superadminController.toggleCourseStatus); // Add this
router.delete('/courses/:id', isSuperAdmin, superadminController.deleteCourse);

// Roles Management
router.get('/roles', superadminController.getAllRoles);
router.get('/roles/:roleId', superadminController.getRoleWithModules); // Get single role with modules
router.post('/roles', isSuperAdmin, superadminController.createRole);
router.put('/roles/:id', isSuperAdmin, superadminController.updateRole);
router.delete('/roles/:id', isSuperAdmin, superadminController.deleteRole);

// Permissions Management
router.get('/permissions', superadminController.getAllPermissions);
router.post('/roles/assign-permission', isSuperAdmin, superadminController.assignPermission);
router.post('/roles/remove-permission', isSuperAdmin, superadminController.removePermission);

// Alternative routes with path parameters (for frontend convenience)
router.post('/roles/:roleId/permissions', isSuperAdmin, superadminController.assignPermissionsToRole);
router.delete('/roles/:roleId/permissions/:permissionId', isSuperAdmin, superadminController.removePermissionFromRole);

// Module access management (if you want to control which roles can access which modules)
router.put('/roles/:roleId/modules', isSuperAdmin, superadminController.assignModulesToRole); // Changed POST to PUT
router.get('/roles/:roleId/modules', superadminController.getRoleModules);
router.delete('/roles/:roleId/modules/:moduleId', isSuperAdmin, superadminController.removeModuleFromRole);

// Audit Logs
router.get('/audit-logs', superadminController.getAuditLogs);

module.exports = router;
