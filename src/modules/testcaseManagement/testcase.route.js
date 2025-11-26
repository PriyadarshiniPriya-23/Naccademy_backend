const express = require('express');
const router = express.Router();
const testcaseController = require('./testcase.controller');
const dashboardController = require('./dashboard.controller');
const { authenticateToken } = require('../../middleware/auth.middleware'); // ✅ ADD THIS

// ✅ ADD: Apply authentication to all testcase routes
router.use(authenticateToken);

// Testcase routes
router.post('/', testcaseController.create); // ✅ Use consistent method names
router.post('/bulk', testcaseController.bulkCreate);
router.get('/executed', testcaseController.getExecuted);
router.get('/non-executed', testcaseController.getNonExecuted);
router.get('/execution-summary', testcaseController.getExecutionSummary);
router.get('/execution-stats/:projectId', testcaseController.getProjectExecutionStats);
router.get('/stats', testcaseController.getStats);
router.get('/', testcaseController.getAll);
router.get('/:id', testcaseController.getById);
router.put('/:id', testcaseController.update);
router.delete('/:id', testcaseController.remove);

// Dashboard routes
router.get('/dashboard/summary', dashboardController.getSummary);

module.exports = router;