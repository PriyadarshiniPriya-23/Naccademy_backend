// routes/admin.routes.js
const express = require('express');
const router = express.Router();
const adminController = require('./admin.controller');
const { authenticateToken, isAdmin } = require('../../middleware/auth.middleware');

// Apply authentication and admin check to all routes
router.use(authenticateToken);
router.use(isAdmin);

// User Management
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.get('/users/:id', adminController.getUserById);

// Project Management
router.get('/projects', adminController.getAllProjects);
router.post('/projects', adminController.createProject);
router.put('/projects/:id', adminController.updateProject);
router.delete('/projects/:id', adminController.deleteProject);
router.get('/projects/:id', adminController.getProjectById);

// Project Assignment
router.post('/projects/:projectId/assign-users', adminController.assignUsersToProject);
router.delete('/projects/:projectId/users/:userId', adminController.removeUserFromProject);
router.get('/projects/:projectId/users', adminController.getProjectUsers);

// Module Management
router.get('/projects/:projectId/modules', adminController.getProjectModules);
router.post('/projects/:projectId/modules', adminController.createModules);
router.put('/modules/:id', adminController.updateModule);
router.delete('/modules/:id', adminController.deleteModule);

// Module Assignment
router.post('/modules/:moduleId/assign-users', adminController.assignUsersToModule);
router.delete('/modules/:moduleId/users/:userId', adminController.removeUserFromModule);
router.get('/modules/:moduleId/users', adminController.getModuleUsers);

// Test Cases View
router.get('/projects/:projectId/testcases', adminController.getProjectTestCases);
router.get('/modules/:moduleId/testcases', adminController.getModuleTestCases);
router.get('/users/:userId/testcases', adminController.getUserTestCases);

// Dashboard Stats
router.get('/dashboard/stats', adminController.getDashboardStats);

module.exports = router;