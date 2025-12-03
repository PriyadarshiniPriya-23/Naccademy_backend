// src/modules/defectManagement/defect-project.route.js
const express = require('express');
const router = express.Router();
const controller = require('./defect-project.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

router.post('/', authenticateToken, controller.createProject);
router.get('/', authenticateToken, controller.getAllProjects);
router.get('/:projectId/defects-count', authenticateToken, controller.getProjectDefectsCount);
router.get('/:projectId', authenticateToken, controller.getProjectById);
router.put('/:projectId', authenticateToken, controller.updateProject);
router.delete('/:projectId', authenticateToken, controller.deleteProject);

// Module endpoints
router.post('/:projectId/modules', authenticateToken, controller.createModulesForProject);
router.post('/:projectId/modules/save', authenticateToken, controller.saveModulesForProject);

module.exports = router;
