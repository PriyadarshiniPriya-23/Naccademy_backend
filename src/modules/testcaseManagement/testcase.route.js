const express = require('express');
const router = express.Router();
const testcaseController = require('./testcase.controller');
const { authGuard } = require('../../middleware/auth.middleware');

// Apply auth middleware to all routes
router.use(authGuard);

// Execution summary routes
router.get('/execution-summary', testcaseController.getExecutionSummary);
router.get('/execution-stats/:projectId', testcaseController.getProjectExecutionStats);

// Executed and Non-Executed routes
router.get('/executed', testcaseController.getExecuted);
router.get('/non-executed', testcaseController.getNonExecuted);

// Statistics
router.get('/stats', testcaseController.getStats);

// Bulk operations
router.post('/bulk', testcaseController.bulkCreate);

// Testcase CRUD
router.get('/', testcaseController.getAll);
router.post('/', testcaseController.create);
router.get('/:id', testcaseController.getById);
router.put('/:id', testcaseController.update);
router.delete('/:id', testcaseController.remove);

module.exports = router;