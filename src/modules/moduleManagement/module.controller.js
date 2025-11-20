const service = require('./module.service');
const { success, error } = require('../../utils/response');

exports.create = async (req, res, next) => {
  try {
    const { projectId, name, description, customFields } = req.body;
    
    if (!projectId || !name) {
      return error(res, 'projectId and name are required', 400);
    }

    const data = await service.create({
      projectId,
      name,
      description,
      customFields
    });
    
    return success(res, data, 201);
  } catch (err) {
    next(err);
  }
};

exports.createBulk = async (req, res, next) => {
  try {
    const { projectId, modules } = req.body;
    
    if (!projectId || !Array.isArray(modules) || modules.length === 0) {
      return error(res, 'projectId and modules array are required', 400);
    }

    const data = await service.createBulk(projectId, modules);
    return success(res, data, 201);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    
    if (!projectId) {
      return error(res, 'projectId query parameter is required', 400);
    }

    const data = await service.getAll(projectId);
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const data = await service.getById(req.params.id);
    if (!data) {
      return error(res, 'Module not found', 404);
    }
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await service.update(req.params.id, req.body);
    if (!data) {
      return error(res, 'Module not found', 404);
    }
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const ok = await service.remove(req.params.id);
    if (!ok) {
      return error(res, 'Module not found', 404);
    }
    return success(res, { message: 'Module deleted successfully' });
  } catch (err) {
    next(err);
  }
};