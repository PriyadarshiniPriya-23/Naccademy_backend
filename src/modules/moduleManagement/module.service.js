// src/modules/moduleManagement/module.service.js
const { Module, Project, Testcase, Sequelize } = require('../../models');

/**
 * Create a new module
 */
async function create({ projectId, name, description, customFields, createdBy }) {
  if (!projectId) throw new Error('projectId is required');
  if (!name) throw new Error('name is required');

  const project = await Project.findOne({ where: { id: projectId } });
  if (!project) throw new Error('Project not found');

  const module = await Module.create({
    project_id: projectId,
    name,
    description: description || null,
    custom_fields: customFields || {},
    created_by: createdBy || null, // Make it optional
  });

  return module.toJSON();
}

/**
 * Bulk create modules for a project
 */
async function createBulk(projectId, modules, createdBy) {
  if (!projectId) throw new Error("projectId is required");

  const project = await Project.findOne({ where: { id: projectId } });
  if (!project) throw new Error("Project not found");

  const results = [];

  for (const m of modules) {
    try {
      const created = await create({
        projectId,
        name: m.name,
        description: m.description,
        customFields: m.customFields,
        createdBy,
      });
      results.push(created);
    } catch (err) {
      results.push({ error: err.message, data: m });
    }
  }

  return results;
}

async function getAll(projectId, userId) {
  const whereClause = {};

  if (projectId) {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId);
    let projectIdToUse = projectId;

    if (!isUUID) {
      // It's a project_code, need to resolve it
      const projectWhere = { project_code: projectId };
      // Only add created_by filter if userId is provided
      if (userId) {
        projectWhere.created_by = userId;
      }

      const project = await Project.findOne({
        where: projectWhere
      });

      if (!project) {
        throw new Error(`Project not found: ${projectId}`);
      }

      projectIdToUse = project.id;
    }

    whereClause.project_id = projectIdToUse;
  }

  const modules = await Module.findAll({
    where: whereClause,
    include: [
      {
        model: Project,
        as: "project",
        attributes: ["id", "name", "project_code"],
      },
      {
        model: Testcase,
        as: "testcases",
        attributes: ["id"],
        required: false
      }
    ],
    order: [["created_at", "DESC"]]
  });

  return modules.map((m) => {
    const json = m.toJSON();

    json.project_name = json.project?.name || null;
    json.project_code = json.project?.project_code || null;

    json.testcase_ids = Array.isArray(json.testcases)
      ? json.testcases.map((t) => t.id)
      : [];

    json.testcase_count = json.testcase_ids.length;

    delete json.project;
    delete json.testcases;

    return json;
  });
}

/**
 * Get module by ID
 */
async function getById(id, userId) {
  const whereClause = { id, ...(userId && { created_by: userId }) };

  const module = await Module.findOne({
    where: whereClause,
    include: [
      {
        model: Project,
        as: 'project',
        attributes: ['id', 'name', 'project_code'],
        ...(userId && { where: { created_by: userId } }),
      },
      {
        model: Testcase,
        as: 'testcases',
        attributes: ['id', 'title', 'steps', 'expected_result'],
      },
    ],
  });

  if (!module) return null;

  const json = module.toJSON();
  json.project_name = json.project?.name || null;
  json.project_code = json.project?.project_code || null;

  delete json.project;

  return json;
}

/**
 * Update module
 */
async function update(id, data, userId) {
  const whereClause = { id, ...(userId && { created_by: userId }) };

  const module = await Module.findOne({ where: whereClause });
  if (!module) return null;

  const mapping = {
    name: 'name',
    description: 'description',
    customFields: 'custom_fields',
  };

  const updates = {};
  for (const [camelKey, columnName] of Object.entries(mapping)) {
    if (data.hasOwnProperty(camelKey)) {
      updates[columnName] = data[camelKey];
    }
  }

  if (Object.keys(updates).length === 0) return module.toJSON();

  updates.updated_at = new Date();

  await module.update(updates);
  return module.toJSON();
}

/**
 * Delete module
 */
async function remove(id, userId) {
  const whereClause = { id, ...(userId && { created_by: userId }) };

  const deletedCount = await Module.destroy({ where: whereClause });
  return deletedCount > 0;
}

module.exports = {
  create,
  createBulk,
  getAll,
  getById,
  update,
  remove,
};
