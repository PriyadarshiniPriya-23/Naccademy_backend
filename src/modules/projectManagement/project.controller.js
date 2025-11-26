// src/modules/projectManagement/project.controller.js
const service = require('./project.service');
const { success, error } = require('../../utils/response');

// CREATE PROJECT
exports.create = async (req, res, next) => {
  try {
    const createdBy = req.user?.id || req.user?.userId || null;
    const data = await service.create({ ...req.body, createdBy });
    return success(res, data, 201);
  } catch (err) {
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message || 'Validation error', err.statusCode || 400);
    }
    if (err.code === 'PROJECT_CODE_EXISTS') {
      return error(res, err.message || 'Project code already exists', err.statusCode || 400);
    }
    next(err);
  }
};

// GET ALL PROJECTS - Support type query param
exports.getAll = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    // ✅ ADD: Validate userId exists
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }
    
    const queryParams = req.query; // { type: 'personal' | 'assigned' }
    const data = await service.getAll(userId, queryParams);
    return success(res, data, 200);
  } catch (err) {
    next(err);
  }
};

// GET PROJECT BY ID
exports.getById = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    // ✅ ADD: Validate userId exists
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }
    
    const data = await service.getById(req.params.id, userId);
    if (!data) {
      return error(res, 'Project not found or access denied', 404);
    }
    return success(res, data, 200);
  } catch (err) {
    next(err);
  }
};

// UPDATE PROJECT
exports.update = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    // ✅ ADD: Validate userId exists
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }
    
    const data = await service.update(req.params.id, req.body, userId);
    if (!data) {
      return error(res, 'Project not found or unauthorized', 404);
    }
    return success(res, data, 200);
  } catch (err) {
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message || 'Validation error', err.statusCode || 400);
    }
    next(err);
  }
};

// DELETE PROJECT
exports.remove = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    // ✅ ADD: Validate userId exists
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }
    
    const ok = await service.remove(req.params.id, userId);
    if (!ok) {
      return error(res, 'Project not found or unauthorized', 404);
    }
    return success(res, { message: 'Project deleted successfully' }, 200);
  } catch (err) {
    next(err);
  }
};

// ADMIN: ASSIGN PROJECT TO USER
exports.assignProject = async (req, res, next) => {
  try {
    const { projectId, userId: targetUserId } = req.body;
    
    if (!projectId || !targetUserId) {
      return error(res, 'projectId and userId are required', 400);
    }
    
    const assignedProject = await service.assignProjectToUser(projectId, targetUserId);
    return success(res, assignedProject, 201);
  } catch (err) {
    if (err.code === 'NOT_FOUND') {
      return error(res, err.message, 404);
    }
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message, 400);
    }
    next(err);
  }
};