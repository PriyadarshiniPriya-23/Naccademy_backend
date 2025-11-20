// src/modules/auth/auth.controller.js
const service = require('./auth.service');
const { success, error } = require('../../utils/response');

exports.register = async (req, res, next) => {
  try {
    // service.register returns: { user, token }
    const result = await service.register(req.body);
    return success(res, result, 201);
  } catch (err) {
    if (err.code === 'EMAIL_EXISTS') {
      return error(res, 'Email already in use', 400);
    }
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message, err.statusCode || 400);
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    // service.login returns: { user, token }
    const result = await service.login(req.body);
    return success(res, result, 200);
  } catch (err) {
    if (err.code === 'INVALID_CREDENTIALS') {
      return error(res, 'Invalid email or password', 401);
    }
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message, err.statusCode || 400);
    }
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const result = await service.logout(); // currently just returns a message
    return success(res, result, 200);
  } catch (err) {
    next(err);
  }
};