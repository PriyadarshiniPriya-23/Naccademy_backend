// src/modules/dashboard/dashboard.controller.js
const service = require('./dashboard.service');
const { success } = require('../../utils/response');

exports.getSummary = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    const userId = req.user?.id || req.user?.userId;
    
    const data = await service.getSummary({ projectId, userId });
    return success(res, data);
  } catch (err) {
    next(err);
  }
};