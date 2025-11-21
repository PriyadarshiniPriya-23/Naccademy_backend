const express = require('express');
const router = express.Router();
const defectController = require('./defect.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

// All defect routes require authentication
router.use(authenticateToken);

// Defect routes
router.post('/', defectController.createDefect);
router.post('/bulk', defectController.bulkCreateDefects);
router.get('/stats', defectController.getDefectStats);
router.get('/', defectController.getAllDefects);
router.get('/:id', defectController.getDefectById);
router.put('/:id', defectController.updateDefect);
router.delete('/:id', defectController.deleteDefect);

module.exports = router;
