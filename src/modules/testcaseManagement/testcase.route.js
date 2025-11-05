const express = require('express');
const router = express.Router();
const testcaseController = require('./testcase.controller');
const dashboardController = require('./dashboard.controller');
const { authGuard } = require('../../middleware/auth.middleware');

router.use(authGuard);

// Dashboard comes under testcase management
router.get('/dashboard/summary', dashboardController.getSummary);

// Testcase CRUD
router.get('/', testcaseController.getAll);
router.post('/', testcaseController.create);
router.get('/:id', testcaseController.getById);
router.put('/:id', testcaseController.update);
router.delete('/:id', testcaseController.remove);

module.exports = router;
