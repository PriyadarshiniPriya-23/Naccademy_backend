const express = require('express');
const router = express.Router();
const controller = require('./project.controller');
const { authGuard } = require('../../middleware/auth.middleware');

// All project APIs require auth
router.use(authGuard);

// Create project
router.post('/', controller.create);

// List all projects
router.get('/', controller.getAll);

// Get single project by id
router.get('/:id', controller.getById);

// Update project
router.put('/:id', controller.update);

// Delete project
router.delete('/:id', controller.remove);

module.exports = router;


