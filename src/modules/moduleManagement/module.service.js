// src/modules/moduleManagement/module.service.js
const { Module, Project, Testcase } = require('../../models');

const sequelize = Module.sequelize;

/**
 * Helper: resolve project identifier (id or project_code) to numeric project_id
 */
async function getProjectId(projectCodeOrId) {
  if (!projectCodeOrId) {
    throw new Error('Missing project identifier');
  }

  const input = String(projectCodeOrId).trim();
  if (!input) {
    throw new Error('Project identifier cannot be empty');
  }

  // If it's all digits -> treat as primary key id
  if (/^\d+$/.test(input)) {
    const project = await Project.findByPk(parseInt(input, 10));
    if (!project) {
      throw new Error(`Project not found for id: ${input}`);
    }
    return project.id;
  }

  // Otherwise, look up by project_code (case-insensitive)
  const project = await Project.findOne({
    where: sequelize.where(
      sequelize.fn('LOWER', sequelize.col('project_code')),
      input.toLowerCase()
    ),
  });

  if (!project) {
    throw new Error(`Project not found for project code: ${input}`);
  }

  return project.id;
}

/**
 * Create a single module
 */
async function create({ projectId, name, description, customFields }) {
  if (!projectId || !name) {
    throw new Error('projectId and name are required');
  }

  const projectNumericId = await getProjectId(projectId);

  // Get current max display_order for this project
  const maxOrder = await Module.max('display_order', {
    where: { project_id: projectNumericId },
  });

  const nextOrder = (maxOrder || 0) + 1;

  const moduleRow = await Module.create({
    project_id: projectNumericId,
    name,
    description: description || null,
    custom_fields: customFields || null, // JSONB
    display_order: nextOrder,
    is_active: true,
  });

  return moduleRow.toJSON();
}

/**
 * Create multiple modules
 */
async function createBulk(projectId, modules) {
  if (!projectId || !Array.isArray(modules) || modules.length === 0) {
    throw new Error('projectId and modules array are required');
  }

  const projectNumericId = await getProjectId(projectId);

  const created = [];
  for (const mod of modules) {
    const moduleRow = await create({
      projectId: projectNumericId, // already numeric
      name: mod.name,
      description: mod.description,
      customFields: mod.customFields,
    });
    created.push(moduleRow);
  }

  return created;
}

/**
 * Get all modules for a project (with testcase counts)
 */
async function getAll(projectId) {
  const projectNumericId = await getProjectId(projectId);

  // Use raw query through Sequelize to keep aggregation logic (COUNT + ARRAY_AGG)
  const [rows] = await sequelize.query(
    `
    SELECT 
      m.*,
      COUNT(DISTINCT t.id) AS testcase_count,
      ARRAY_AGG(DISTINCT t.id) FILTER (WHERE t.id IS NOT NULL) AS testcase_ids
    FROM modules m
    LEFT JOIN testcases t ON t.module_id = m.id
    WHERE m.project_id = :projectId
    GROUP BY m.id
    ORDER BY m.display_order ASC, m.created_at DESC
    `,
    {
      replacements: { projectId: projectNumericId },
    }
  );

  return rows;
}

/**
 * Get module by ID (with testcase count if needed)
 */
async function getById(id) {
  const moduleRow = await Module.findByPk(id, {
    include: [
      {
        model: Testcase,
        as: 'testcases',
        attributes: ['id'],
      },
    ],
  });

  if (!moduleRow) return null;

  const json = moduleRow.toJSON();
  json.testcase_count = json.testcases ? json.testcases.length : 0;
  json.testcase_ids = json.testcases ? json.testcases.map((t) => t.id) : [];
  delete json.testcases;

  return json;
}

/**
 * Update module
 */
async function update(id, data) {
  if (!id) {
    throw new Error('Module ID is required');
  }

  const moduleRow = await Module.findByPk(id);
  if (!moduleRow) return null;

  const updatable = {
    name: 'name',
    description: 'description',
    customFields: 'custom_fields',
    displayOrder: 'display_order',
    isActive: 'is_active',
  };

  const updates = {};

  for (const [key, value] of Object.entries(data)) {
    if (updatable[key] !== undefined) {
      const column = updatable[key];
      if (key === 'customFields') {
        updates[column] = value || null; // JSONB
      } else {
        updates[column] = value;
      }
    }
  }

  if (Object.keys(updates).length === 0) {
    return moduleRow.toJSON();
  }

  updates.updated_at = new Date();

  await moduleRow.update(updates);
  return moduleRow.toJSON();
}

/**
 * Delete module
 */
async function remove(id) {
  if (!id) {
    throw new Error('Module ID is required');
  }

  const deletedCount = await Module.destroy({
    where: { id },
  });

  return deletedCount > 0;
}

module.exports = {
  getProjectId,
  create,
  createBulk,
  getAll,
  getById,
  update,
  remove,
};
