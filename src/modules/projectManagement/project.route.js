// src/modules/projectManagement/project.routes.js
const express = require('express');
const router = express.Router();
const projectController = require('./project.controller');
const { authenticateToken, authorizeRole } = require('../../middleware/auth.middleware'); // ✅ ADD THIS

// ✅ ADD: Apply authentication to all routes
router.use(authenticateToken);

// GET /api/projects?type=personal|assigned
router.get('/', projectController.getAll);

// POST /api/projects/assign (Admin only)
router.post('/assign', authorizeRole('ADMIN'), projectController.assignProject); // ✅ ADD ADMIN CHECK

// GET /api/projects/:id
router.get('/:id', projectController.getById);

// POST /api/projects
router.post('/', projectController.create);

// PUT /api/projects/:id
router.put('/:id', projectController.update);

// DELETE /api/projects/:id
router.delete('/:id', projectController.remove);

module.exports = router;