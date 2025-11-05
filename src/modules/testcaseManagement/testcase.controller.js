const service = require('./testcase.service');
const { success, error } = require('../../utils/response');

exports.getAll = async (req, res, next) => {
  try {
    const { projectId, moduleId } = req.query;
    const data = await service.getAll({ projectId, moduleId });
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await service.create(req.body);
    return success(res, data, 201);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const data = await service.getById(req.params.id);
    if (!data) {
      return error(res, 'Testcase not found', 404);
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
      return error(res, 'Testcase not found', 404);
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
      return error(res, 'Testcase not found', 404);
    }
    return success(res, { message: 'Deleted' });
  } catch (err) {
    next(err);
  }
};
