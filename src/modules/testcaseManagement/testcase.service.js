const { Testcase, Module } = require('../../models');

exports.getAll = async ({ projectId, moduleId }) => {
  const where = {};
  const include = [];

  if (moduleId) {
    where.module_id = moduleId;
  }

  if (projectId) {
    include.push({
      model: Module,
      as: 'module',
      where: { project_id: projectId },
      required: true
    });
  }

  const testcases = await Testcase.findAll({
    where,
    include: include.length > 0 ? include : undefined,
    order: [['created_at', 'DESC']]
  });

  return testcases;
};

exports.create = async (data) => {
  const { moduleId, title, preconditions, priority, status, automationStatus } = data;

  if (!moduleId || !title) {
    throw new Error('moduleId and title are required');
  }

  const testcase = await Testcase.create({
    module_id: moduleId,
    title,
    preconditions: preconditions || null,
    priority: priority || 'MEDIUM',
    status: status || 'DRAFT',
    automation_status: automationStatus || 'MANUAL'
  });

  return testcase;
};

exports.getById = async (id) => {
  const testcase = await Testcase.findByPk(id);
  return testcase || null;
};

exports.update = async (id, data) => {
  const testcase = await Testcase.findByPk(id);
  
  if (!testcase) {
    return null;
  }

  const updateData = {};

  if (data.moduleId !== undefined) {
    updateData.module_id = data.moduleId;
  }
  if (data.title !== undefined) {
    updateData.title = data.title;
  }
  if (data.preconditions !== undefined) {
    updateData.preconditions = data.preconditions;
  }
  if (data.priority !== undefined) {
    updateData.priority = data.priority;
  }
  if (data.status !== undefined) {
    updateData.status = data.status;
  }
  if (data.automationStatus !== undefined) {
    updateData.automation_status = data.automationStatus;
  }

  if (Object.keys(updateData).length === 0) {
    return testcase;
  }

  await testcase.update(updateData);

  return testcase;
};

exports.remove = async (id) => {
  const result = await Testcase.destroy({
    where: { id }
  });
  return result > 0;
};
