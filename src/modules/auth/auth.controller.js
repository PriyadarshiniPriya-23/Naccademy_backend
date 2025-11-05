const service = require('./auth.service');
const { success, error } = require('../../utils/response');

exports.register = async (req, res, next) => {
  try {
    const user = await service.register(req.body);
    return success(res, { user }, 201);
  } catch (err) {
    if (err.code === 'EMAIL_EXISTS') {
      return error(res, 'Email already in use', 400);
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const result = await service.login(req.body);
    return success(res, result, 200);
  } catch (err) {
    if (err.code === 'INVALID_CREDENTIALS') {
      return error(res, 'Invalid email or password', 401);
    }
    next(err);
  }
};
