const express = require('express');
const router = express.Router();
const moduleController = require('./module.controller');

// Module routes (no auth for now)
router.post('/', moduleController.create);
router.post('/bulk', moduleController.createBulk);
router.get('/', moduleController.getAll);
router.get('/:id', moduleController.getById);
router.put('/:id', moduleController.update);
router.delete('/:id', moduleController.remove);

module.exports = router;
