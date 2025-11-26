// src/modules/moduleManagement/module.service.js
const { Module, Project, Testcase, Sequelize } = require('../../models');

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

  // ✅ Determine module type based on project type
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
 * Get all modules - supports both personal workspace and assigned projects
 * @param {string} userId - Current user ID
 * @param {object} queryParams - { type: 'personal' | 'assigned', projectId?: string }
 */
async function getAll(userId, queryParams = {}) {
  if (!userId) {
    throw new Error('userId is required');
  }

  const { type, projectId } = queryParams;

  let moduleWhereClause = {};
  let projectWhereClause = {};

  // ✅ FIX: Filter BOTH modules AND projects by type
  if (type === 'personal') {
    // Personal workspace: only PERSONAL modules from PERSONAL projects
    moduleWhereClause = {
      module_type: 'PERSONAL'
    };
    projectWhereClause = {
      created_by: userId,
      project_type: 'PERSONAL'
    };
  } else if (type === 'assigned') {
    // NammaQA portal: only ASSIGNED modules from ASSIGNED projects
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
    // Default: personal modules
    moduleWhereClause = {
      module_type: 'PERSONAL'
    };
    projectWhereClause = {
      created_by: userId,
      project_type: 'PERSONAL'
    };
  }

  // Filter by specific project if provided
  if (projectId) {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId);
    
    if (isUUID) {
      projectWhereClause.id = projectId;
    } else {
      projectWhereClause.project_code = projectId;
    }
  }

  const modules = await Module.findAll({
    where: moduleWhereClause, // ✅ FIX: Now filtering modules by type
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
 * Update module - Only for PERSONAL modules
 */
async function update(id, data, userId) {
  const module = await Module.findOne({
    where: { 
      id,
      module_type: 'PERSONAL' // ✅ Can only update PERSONAL modules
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
 * Delete module - Only for PERSONAL modules
 */
async function remove(id, userId) {
  const module = await Module.findOne({
    where: { 
      id,
      module_type: 'PERSONAL' // ✅ Can only delete PERSONAL modules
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