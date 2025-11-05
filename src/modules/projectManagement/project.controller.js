const service = require('./project.service');
const { success, error } = require('../../utils/response');

exports.create = async (req, res, next) => {
  try {
    const createdBy = req.user?.userId || null; // from JWT
    const data = await service.create({ ...req.body, createdBy });
    return success(res, data, 201);
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const data = await service.getAll();
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const data = await service.getById(req.params.id);
    if (!data) {
      return error(res, 'Project not found', 404);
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
      return error(res, 'Project not found', 404);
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
      return error(res, 'Project not found', 404);
    }
    return success(res, { message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};
