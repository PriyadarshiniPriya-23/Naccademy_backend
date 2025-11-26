// src/modules/moduleManagement/module.routes.js
const express = require('express');
const router = express.Router();
const moduleController = require('./module.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

// Apply authentication to all module routes
router.use(authenticateToken);

// Module routes
// GET /api/modules?type=personal|assigned&projectId=xyz
router.get('/', moduleController.getAll);

// GET /api/modules/:id
router.get('/:id', moduleController.getById);

// POST /api/modules
router.post('/', moduleController.create);

// POST /api/modules/bulk
router.post('/bulk', moduleController.createBulk);

// PUT /api/modules/:id
router.put('/:id', moduleController.update);

// DELETE /api/modules/:id
router.delete('/:id', moduleController.remove);

module.exports = router;