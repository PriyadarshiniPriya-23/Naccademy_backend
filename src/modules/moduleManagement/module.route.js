const express = require('express');
const router = express.Router();
const controller = require('./module.controller');
const { authGuard } = require('../../middleware/auth.middleware');

// All module APIs require auth
router.use(authGuard);

// Create module
router.post('/', controller.create);

// List modules (optionally filter by projectId)
router.get('/', controller.getAll);

// Get single module
router.get('/:id', controller.getById);

// Update module
router.put('/:id', controller.update);

// Delete module
router.delete('/:id', controller.remove);

// Bulk create modules
router.post('/bulk', controller.createBulk);

module.exports = router;
