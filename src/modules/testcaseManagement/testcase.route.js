const express = require('express');
const router = express.Router();
const testcaseController = require('./testcase.controller');
const dashboardController = require('./dashboard.controller');

// Testcase routes (no auth for now)
router.post('/', testcaseController.createTestcase);
router.post('/bulk', testcaseController.bulkCreateTestcases);
router.get('/executed', testcaseController.getExecutedTestcases);
router.get('/non-executed', testcaseController.getNonExecutedTestcases);
router.get('/execution-summary', testcaseController.getExecutionSummary);
router.get('/execution-stats/:projectId', testcaseController.getProjectExecutionStats);
router.get('/stats', testcaseController.getTestcaseStats);
router.get('/', testcaseController.getAllTestcases);
router.get('/:id', testcaseController.getTestcaseById);
router.put('/:id', testcaseController.updateTestcase);
router.delete('/:id', testcaseController.deleteTestcase);

// Dashboard routes
router.get('/dashboard/summary', dashboardController.getSummary);

module.exports = router;