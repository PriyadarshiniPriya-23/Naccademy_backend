const service = require('./dashboard.service');
const { success } = require('../../utils/response');

exports.getSummary = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    const data = await service.getSummary({ projectId });
    return success(res, data);
  } catch (err) {
    next(err);
  }
};
