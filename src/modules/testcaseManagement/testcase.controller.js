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

