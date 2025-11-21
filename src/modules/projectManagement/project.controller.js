// src/modules/projectManagement/project.controller.js
const service = require('./project.service');
const { success, error } = require('../../utils/response');

// CREATE PROJECT
exports.create = async (req, res, next) => {
  try {
    // from JWT middleware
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

// GET ALL PROJECTS - Filter by logged-in user
exports.getAll = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.getAll(userId);
    return success(res, data, 200);
  } catch (err) {
    next(err);
  }
};

// GET PROJECT BY ID - Filter by logged-in user
exports.getById = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.getById(req.params.id, userId);
    if (!data) {
      return error(res, 'Project not found', 404);
    }
    return success(res, data, 200);
  } catch (err) {
    next(err);
  }
};

// UPDATE PROJECT - Only own projects
exports.update = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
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

// DELETE PROJECT - Only own projects
exports.remove = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const ok = await service.remove(req.params.id, userId);
    if (!ok) {
      return error(res, 'Project not found or unauthorized', 404);
    }
    return success(res, { message: 'Deleted' }, 200);
  } catch (err) {
    next(err);
  }
};