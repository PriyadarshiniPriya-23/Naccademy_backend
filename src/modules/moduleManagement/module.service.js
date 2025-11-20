const { Module, Project } = require('../../models');

// helper: resolve a projectId that might be an integer id or a project_code (e.g. "PRJ001")
async function resolveProjectId(projectId) {
  if (!projectId) {
    throw new Error('projectId is required');
  }

  // If it's a number, use it directly
  if (!isNaN(projectId)) {
    return parseInt(projectId, 10);
  }

  // Otherwise treat it as project_code (e.g. "PRJ001")
  const project = await Project.findOne({
    where: { project_code: projectId }
  });

  if (!project) {
    throw new Error('Project not found for given projectId/project_code');
  }

  return project.id; // integer id
}

// Create a module
exports.create = async ({ projectId, name, description }) => {
  if (!projectId || !name) {
    throw new Error('projectId and name are required');
  }

  // allow projectId to be either uuid or project_code like "PRJ001"
  const dbProjectId = await resolveProjectId(projectId);

  const module = await Module.create({
    project_id: dbProjectId,
    name,
    description: description || null
  });

  return module;
};

// List modules (optionally filter by projectId)
exports.getAll = async ({ projectId }) => {
  const where = {};

  if (projectId) {
    const dbProjectId = await resolveProjectId(projectId);
    where.project_id = dbProjectId;
  }

  const modules = await Module.findAll({
    where,
    order: [['created_at', 'DESC']]
  });

  return modules;
};

// Get one module
exports.getById = async (id) => {
  const module = await Module.findByPk(id);
  return module || null;
};

// Update module
exports.update = async (id, data) => {
  const module = await Module.findByPk(id);
  
  if (!module) {
    return null;
  }

  const updateData = {};

  // If projectId is present in data, resolve it first
  if (data.projectId) {
    updateData.project_id = await resolveProjectId(data.projectId);
  }

  if (data.name !== undefined) {
    updateData.name = data.name;
  }

  if (data.description !== undefined) {
    updateData.description = data.description;
  }

  if (Object.keys(updateData).length === 0) {
    return module;
  }

  await module.update(updateData);

  return module;
};

// Delete module
exports.remove = async (id) => {
  const result = await Module.destroy({
    where: { id }
  });
  return result > 0;
};
