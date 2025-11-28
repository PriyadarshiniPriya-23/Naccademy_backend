// src/modules/moduleManagement/module.service.js

const { Module, Project, Testcase, User, Sequelize } = require('../../models');

/**
 * Create a new module
 */
async function create({ projectId, name, description, customFields, createdBy }) {
  if (!projectId) throw new Error('projectId is required');
  if (!name) throw new Error('name is required');

  // Check if user has access to project
  const project = await Project.findOne({
    where: {
      id: projectId,
      [Sequelize.Op.or]: [
        { created_by: createdBy },
        { assigned_to: createdBy }
      ]
    }
  });

  if (!project) throw new Error('Project not found or unauthorized');

  // Determine module type
  const moduleType = project.project_type === 'ASSIGNED' ? 'ASSIGNED' : 'PERSONAL';
  const assignedTo = project.project_type === 'ASSIGNED' ? createdBy : null;

  const module = await Module.create({
    project_id: projectId,
    name,
    description: description || null,
    custom_fields: customFields || {},
    created_by: createdBy || null,
    module_type: moduleType,
    assigned_to: assignedTo,
  });

  return module.toJSON();
}

/**
 * Bulk create modules for a project
 */
async function createBulk(projectId, modules, createdBy) {
  if (!projectId) throw new Error("projectId is required");

  const project = await Project.findOne({
    where: {
      id: projectId,
      [Sequelize.Op.or]: [
        { created_by: createdBy },
        { assigned_to: createdBy }
      ]
    }
  });

  if (!project) throw new Error("Project not found or unauthorized");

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

/**
 * Get all modules
 */
// src/modules/moduleManagement/module.service.js

async function getAll(userId, queryParams = {}) {
  if (!userId) throw new Error('userId is required');

  // ✅ Get user to check role
  const user = await User.findByPk(userId);
  if (!user) throw new Error('User not found');

  const { type, projectId } = queryParams;

  let moduleWhereClause = {};
  let projectWhereClause = {};

  // ✅ ADMIN: Can see ALL modules
  if (user.role === 'ADMIN') {
    if (type === 'personal') {
      moduleWhereClause = { module_type: 'PERSONAL' };
      projectWhereClause = { project_type: 'PERSONAL' };
    } else if (type === 'assigned') {
      moduleWhereClause = { module_type: 'ASSIGNED' };
      projectWhereClause = { project_type: 'ASSIGNED', is_assigned: true };
    } else {
      // No filter - see everything
      moduleWhereClause = {};
      projectWhereClause = {};
    }
  }
  // ✅ ENROLLED: Personal + assigned modules
  else if (user.role === 'ENROLLED') {
    if (type === 'personal') {
      moduleWhereClause = { module_type: 'PERSONAL' };
      projectWhereClause = {
        created_by: userId,
        project_type: 'PERSONAL'
      };
    } else if (type === 'assigned') {
      moduleWhereClause = {
        module_type: 'ASSIGNED',
        assigned_to: userId
      };
      projectWhereClause = {
        assigned_to: userId,
        project_type: 'ASSIGNED',
        is_assigned: true
      };
    } else {
      // Default: personal
      moduleWhereClause = { module_type: 'PERSONAL' };
      projectWhereClause = {
        created_by: userId,
        project_type: 'PERSONAL'
      };
    }
  }
  // ✅ NON_ENROLLED: Only personal modules
  else if (user.role === 'NON_ENROLLED') {
    moduleWhereClause = { module_type: 'PERSONAL' };
    projectWhereClause = {
      created_by: userId,
      project_type: 'PERSONAL'
    };
  }

  // Handle projectId filter
  if (projectId) {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId);

    if (isUUID) {
      projectWhereClause.id = projectId;
    } else {
      const project = await Project.findOne({
        where: {
          project_code: projectId,
          ...projectWhereClause
        }
      });

      if (!project) throw new Error(`Project not found: ${projectId}`);
      projectWhereClause.id = project.id;
    }
  }

  const modules = await Module.findAll({
    where: moduleWhereClause,
    include: [
      {
        model: Project,
        as: "project",
        attributes: ["id", "name", "project_code", "project_type"],
        where: projectWhereClause,
        required: true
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
    json.project_type = json.project?.project_type || null;
    json.testcase_ids = json.testcases?.map(t => t.id) || [];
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
  const module = await Module.findOne({
    where: { id },
    include: [
      {
        model: Project,
        as: 'project',
        attributes: ['id', 'name', 'project_code', 'project_type'],
        where: {
          [Sequelize.Op.or]: [
            { created_by: userId },
            { assigned_to: userId }
          ]
        },
        required: true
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
  json.project_type = json.project?.project_type || null;

  delete json.project;

  return json;
}

/**
 * Update module (only PERSONAL modules)
 */
async function update(id, data, userId) {
  const module = await Module.findOne({
    where: {
      id,
      module_type: 'PERSONAL'
    },
    include: [{
      model: Project,
      as: 'project',
      where: {
        created_by: userId,
        project_type: 'PERSONAL'
      },
      required: true
    }]
  });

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
 * Delete module (only PERSONAL modules)
 */
async function remove(id, userId) {
  const module = await Module.findOne({
    where: {
      id,
      module_type: 'PERSONAL'
    },
    include: [{
      model: Project,
      as: 'project',
      where: {
        created_by: userId,
        project_type: 'PERSONAL'
      },
      required: true
    }]
  });

  if (!module) return false;

  await module.destroy();
  return true;
}

module.exports = {
  create,
  createBulk,
  getAll,
  getById,
  update,
  remove,
};
