// src/modules/moduleManagement/module.controller.js
const service = require('./module.service');
const { success, error } = require('../../utils/response');

exports.create = async (req, res, next) => {
  try {
    const { projectId, name, description, customFields } = req.body;
    const userId = req.user?.id || req.user?.userId;

    const data = await service.create({
      projectId,
      name,
      description,
      customFields,
      createdBy: userId,
    });

    return success(res, data, 201);
  } catch (err) {
    if (err.message.includes('unauthorized') || err.message.includes('not found')) {
      return error(res, err.message, 403);
    }
    next(err);
  }
};

exports.createBulk = async (req, res, next) => {
  try {
    const { projectId, modules } = req.body;
    const userId = req.user?.id || req.user?.userId;

    const data = await service.createBulk(projectId, modules, userId);

    return success(res, data, 201);
  } catch (err) {
    if (err.message.includes('unauthorized') || err.message.includes('not found')) {
      return error(res, err.message, 403);
    }
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    const userId = req.user?.id || req.user?.userId;

    const data = await service.getAll(projectId, userId);

    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.getById(req.params.id, userId);
    if (!data) {
      return error(res, 'Module not found or unauthorized', 404);
    }
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const data = await service.update(req.params.id, req.body, userId);
    if (!data) {
      return error(res, 'Module not found or unauthorized', 404);
    }
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const ok = await service.remove(req.params.id, userId);
    if (!ok) {
      return error(res, 'Module not found or unauthorized', 404);
    }
    return success(res, { message: 'Module deleted successfully' });
  } catch (err) {
    next(err);
  }
};