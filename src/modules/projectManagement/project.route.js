const express = require('express');
const router = express.Router();
const projectController = require('./project.controller');

// Project routes (no auth for now, you can add later if needed)
router.post('/', projectController.create);
router.get('/', projectController.getAll);
router.get('/:id', projectController.getById);
router.put('/:id', projectController.update);
router.delete('/:id', projectController.remove);

module.exports = router;


