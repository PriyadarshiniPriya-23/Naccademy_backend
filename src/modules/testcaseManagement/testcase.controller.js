// src/modules/testcaseManagement/testcase.controller.js
const service = require('./testcase.service');
const { success, error } = require('../../utils/response');

/**
 * Get all testcases with optional filters
 */
exports.getAll = async (req, res, next) => {
  try {
    const { projectId, moduleId, status } = req.query;
    const userId = req.user?.id || req.user?.userId;
    
    const data = await service.getAll({ projectId, moduleId, status, userId });
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Get executed testcases (Pass or Fail)
 */
exports.getExecuted = async (req, res, next) => {
  try {
    const { projectId, moduleId, status } = req.query;
    const userId = req.user?.id || req.user?.userId;
    
    const data = await service.getExecuted({ projectId, moduleId, status, userId });
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Get non-executed testcases (Not Executed)
 */
exports.getNonExecuted = async (req, res, next) => {
  try {
    const { projectId, moduleId } = req.query;
    const userId = req.user?.id || req.user?.userId;
    
    const data = await service.getNonExecuted({ projectId, moduleId, userId });
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Get execution summary for all projects
 */
exports.getExecutionSummary = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.getExecutionSummary(userId);
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Get execution stats for a specific project
 */
exports.getProjectExecutionStats = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id || req.user?.userId;
    
    if (!projectId) {
      return error(res, 'projectId is required', 400);
    }
    
    const data = await service.getProjectExecutionStats(projectId, userId);
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Create new testcase
 */
exports.create = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.create(req.body, 0, userId);
    return success(res, data, 201);
  } catch (err) {
    if (err.message.includes('required') || err.message.includes('unauthorized')) {
      return error(res, err.message, err.message.includes('unauthorized') ? 403 : 400);
    }
    next(err);
  }
};

/**
 * Get testcase by ID
 */
exports.getById = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.getById(req.params.id, userId);
    if (!data) {
      return error(res, 'Testcase not found or unauthorized', 404);
    }
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Update testcase
 */
exports.update = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.update(req.params.id, req.body, userId);
    if (!data) {
      return error(res, 'Testcase not found or unauthorized', 404);
    }
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

/**
 * Delete testcase
 */
exports.remove = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const ok = await service.remove(req.params.id, userId);
    if (!ok) {
      return error(res, 'Testcase not found or unauthorized', 404);
    }
    return success(res, { message: 'Testcase deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * Bulk create testcases
 */
exports.bulkCreate = async (req, res, next) => {
  try {
    const { testcases } = req.body;
    const userId = req.user?.id || req.user?.userId;
    
    if (!Array.isArray(testcases) || testcases.length === 0) {
      return error(res, 'testcases array is required', 400);
    }
    
    const results = await service.bulkCreate(testcases, userId);
    return success(res, results, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Get testcase statistics
 */
exports.getStats = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    const userId = req.user?.id || req.user?.userId;
    
    if (!projectId) {
      return error(res, 'projectId is required', 400);
    }
    
    const stats = await service.getStats(projectId, userId);
    return success(res, stats);
  } catch (err) {
    next(err);
  }
};

/**
 * Create new testcase
 */
exports.createTestcase = async (req, res) => {
  try {
    const testcase = await service.create(req.body);
    res.status(201).json({ success: true, data: testcase });
  } catch (error) {
    console.error('Error creating testcase:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Bulk create testcases
 */
exports.bulkCreateTestcases = async (req, res) => {
  try {
    const { testcases } = req.body;
    if (!Array.isArray(testcases)) {
      return res.status(400).json({ success: false, message: 'testcases array is required' });
    }
    const results = await service.bulkCreate(testcases);
    res.status(201).json({ success: true, data: results });
  } catch (error) {
    console.error('Error bulk creating testcases:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Get all testcases with optional filters
 */
exports.getAllTestcases = async (req, res) => {
  try {
    const { projectId, moduleId, status } = req.query;
    const testcases = await service.getAll({ projectId, moduleId, status });
    res.json({ success: true, data: testcases });
  } catch (error) {
    console.error('Error fetching testcases:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get executed testcases (Pass or Fail)
 */
exports.getExecutedTestcases = async (req, res) => {
  try {
    const { projectId, moduleId, status } = req.query;
    const testcases = await service.getExecuted({ projectId, moduleId, status });
    res.json({ success: true, data: testcases });
  } catch (error) {
    console.error('Error fetching executed testcases:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get non-executed testcases (Not Executed)
 */
exports.getNonExecutedTestcases = async (req, res) => {
  try {
    const { projectId, moduleId } = req.query;
    const testcases = await service.getNonExecuted({ projectId, moduleId });
    res.json({ success: true, data: testcases });
  } catch (error) {
    console.error('Error fetching non-executed testcases:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get execution summary for all projects
 */
exports.getExecutionSummary = async (req, res) => {
  try {
    const summary = await service.getExecutionSummary();
    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('Error fetching execution summary:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get execution stats for a specific project
 */
exports.getProjectExecutionStats = async (req, res) => {
  try {
    const { projectId } = req.params;
    const stats = await service.getProjectExecutionStats(projectId);
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching project execution stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get testcase statistics
 */
exports.getTestcaseStats = async (req, res) => {
  try {
    const { projectId } = req.query;
    if (!projectId) {
      return res.status(400).json({ success: false, message: 'projectId is required' });
    }
    const stats = await service.getStats(projectId);
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching testcase stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get testcase by ID
 */
exports.getTestcaseById = async (req, res) => {
  try {
    const testcase = await service.getById(req.params.id);
    if (!testcase) {
      return res.status(404).json({ success: false, message: 'Testcase not found' });
    }
    res.json({ success: true, data: testcase });
  } catch (error) {
    console.error('Error fetching testcase:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update testcase
 */
exports.updateTestcase = async (req, res) => {
  try {
    const testcase = await service.update(req.params.id, req.body);
    if (!testcase) {
      return res.status(404).json({ success: false, message: 'Testcase not found' });
    }
    res.json({ success: true, data: testcase });
  } catch (error) {
    console.error('Error updating testcase:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Delete testcase
 */
exports.deleteTestcase = async (req, res) => {
  try {
    const deleted = await service.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Testcase not found' });
    }
    res.json({ success: true, message: 'Testcase deleted successfully' });
  } catch (error) {
    console.error('Error deleting testcase:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};