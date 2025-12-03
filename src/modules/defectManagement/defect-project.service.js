// src/modules/defectManagement/defect-project.service.js
const { Project, Defect, User, Module, Sequelize, sequelize } = require('../../models');
const { Op } = Sequelize;

/**
 * CREATE PROJECT
 */
async function createProject({
  name,
  projectCode,
  appUrlOrName,
  domain,
  subdomain,
  description,
  status = 'ACTIVE',
  createdBy,
}) {
  if (!name) {
    const err = new Error('Project name is required');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  let code = projectCode;

  if (!code) {
    const latest = await Project.findOne({
      order: [['project_code', 'DESC']],
      attributes: ['project_code'],
    });

    let nextNumber = 1;
    if (latest && latest.project_code) {
      const parts = latest.project_code.split('-');
      const num = parseInt(parts[1], 10);
      if (!isNaN(num)) nextNumber = num + 1;
    }
    code = 'PRJ-' + String(nextNumber).padStart(4, '0');
  }

  const existingProject = await Project.findOne({
    where: { project_code: code },
  });
  if (existingProject) {
    const err = new Error('Project code already exists');
    err.code = 'PROJECT_CODE_EXISTS';
    err.statusCode = 400;
    throw err;
  }

  const project = await Project.create({
    project_code: code,
    name,
    app_url_or_name: appUrlOrName,
    domain,
    subdomain,
    description,
    status,
    created_by: createdBy,
  });

  return formatProjectResponse(project);
}

/**
 * GET ALL PROJECTS WITH PAGINATION & SEARCH
 */
async function getAllProjects(userId, { search, status, page = 1, limit = 10 }) {
  const offset = (page - 1) * limit;
  const whereClause = {};

  if (search) {
    whereClause[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { project_code: { [Op.iLike]: `%${search}%` } },
    ];
  }
  if (status) whereClause.status = status;

  const { count, rows } = await Project.findAndCountAll({
    where: whereClause,
    limit,
    offset,
    order: [['created_at', 'DESC']],
  });

  const formattedProjects = await Promise.all(
    rows.map(async (project) => await formatProjectResponseWithDefectCount(project))
  );

  return {
    data: formattedProjects,
    pagination: {
      total: count,
      page,
      limit,
      pages: Math.ceil(count / limit),
    },
  };
}

/**
 * GET PROJECT BY ID OR PROJECT CODE
 */
async function getProjectById(projectId, userId) {
  const project = await Project.findOne({
    where: {
      [Op.or]: [{ id: projectId }, { project_code: projectId }],
    },
  });
  if (!project) return null;
  return formatProjectResponseWithDefectCount(project);
}

/**
 * UPDATE PROJECT
 */
async function updateProject(projectId, updates, userId) {
  const project = await Project.findOne({
    where: {
      [Op.or]: [{ id: projectId }, { project_code: projectId }],
    },
  });
  if (!project) return null;

  if (updates.projectCode && updates.projectCode !== project.project_code) {
    const existing = await Project.findOne({
      where: { project_code: updates.projectCode },
    });
    if (existing) {
      const err = new Error('Project code already exists');
      err.code = 'VALIDATION_ERROR';
      err.statusCode = 400;
      throw err;
    }
  }

  const allowedUpdates = ['name', 'appUrlOrName', 'domain', 'subdomain', 'description', 'status'];
  const updateData = {};
  allowedUpdates.forEach((field) => {
    if (field in updates) {
      if (field === 'appUrlOrName') updateData.app_url_or_name = updates[field];
      else updateData[field] = updates[field];
    }
  });

  if (updates.projectCode) updateData.project_code = updates.projectCode;

  await project.update(updateData);
  return formatProjectResponseWithDefectCount(project);
}

/**
 * DELETE PROJECT
 */
async function deleteProject(projectId, userId) {
  const project = await Project.findOne({
    where: {
      [Op.or]: [{ id: projectId }, { project_code: projectId }],
    },
  });
  if (!project) {
    const err = new Error('Project not found');
    err.code = 'NOT_FOUND';
    throw err;
  }
  await project.destroy();
}

/**
 * GET DEFECTS COUNT FOR A PROJECT
 */
async function getProjectDefectsCount(projectId, userId) {
  const project = await Project.findOne({
    where: {
      [Op.or]: [{ id: projectId }, { project_code: projectId }],
    },
  });
  if (!project) {
    const err = new Error('Project not found');
    err.code = 'NOT_FOUND';
    throw err;
  }

  const defectStats = await Defect.findAll({
    where: { project_id: project.id },
    attributes: ['status', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
    group: ['status'],
    raw: true,
  });

  const totalDefects = await Defect.count({
    where: { project_id: project.id },
  });

  const statsByStatus = {};
  defectStats.forEach((stat) => {
    statsByStatus[stat.status] = parseInt(stat.count, 10);
  });

  return {
    projectId: project.id,
    projectCode: project.project_code,
    totalDefects,
    statsByStatus,
  };
}

/**
 * CREATE MODULES FOR A PROJECT
 * Only allowed if the project has NO modules yet (modules can be added only once).
 */
async function createModules(projectId, payload, userId) {
  const project = await Project.findOne({
    where: { [Op.or]: [{ id: projectId }, { project_code: projectId }] },
  });
  if (!project) {
    const err = new Error('Project not found');
    err.code = 'NOT_FOUND';
    throw err;
  }

  // if project already has modules, reject (modules can be added only once)
  const existingCount = await Module.count({ where: { project_id: project.id } });
  if (existingCount > 0) {
    const err = new Error('Modules already added for this project');
    err.code = 'MODULES_ALREADY_ADDED';
    err.statusCode = 400;
    throw err;
  }

  // normalize modules array
  let modulesArr = [];
  if (Array.isArray(payload?.modules)) modulesArr = payload.modules;
  else if (payload && payload.name) modulesArr = [payload];
  else {
    const err = new Error('Invalid payload for modules');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  const createdModules = [];
  await sequelize.transaction(async (t) => {
    for (const m of modulesArr) {
      if (!m.name || !String(m.name).trim()) {
        const err = new Error('Module name is required');
        err.code = 'VALIDATION_ERROR';
        err.statusCode = 400;
        throw err;
      }

      const created = await Module.create({
        project_id: project.id,
        name: String(m.name).trim(),
        description: m.description || null,
        display_order: typeof m.display_order !== 'undefined' ? m.display_order : null,
        is_active: typeof m.is_active === 'boolean' ? m.is_active : true,
        custom_fields: m.custom_fields || null,
        created_by: userId || null,
      }, { transaction: t });

      createdModules.push({
        id: created.id,
        projectId: created.project_id,
        name: created.name,
        description: created.description,
        customFields: created.custom_fields,
        createdAt: created.created_at,
      });
    }
  });

  return { created: createdModules, count: createdModules.length };
}

/**
 * SAVE / ASSIGN MODULES TO A PROJECT (bulk)
 * This endpoint will also refuse to execute if the project already has modules.
 */
async function saveModules(projectId, modules, userId) {
  const project = await Project.findOne({
    where: { [Op.or]: [{ id: projectId }, { project_code: projectId }] },
  });
  if (!project) {
    const err = new Error('Project not found');
    err.code = 'NOT_FOUND';
    throw err;
  }

  const existingCount = await Module.count({ where: { project_id: project.id } });
  if (existingCount > 0) {
    const err = new Error('Modules already added for this project');
    err.code = 'MODULES_ALREADY_ADDED';
    err.statusCode = 400;
    throw err;
  }

  if (!Array.isArray(modules) || modules.length === 0) {
    const err = new Error('Modules array is required');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  const savedModules = [];
  await sequelize.transaction(async (t) => {
    for (const m of modules) {
      if (m.id) {
        // update and assign existing module (rare, but allowed in general)
        const existing = await Module.findOne({ where: { id: m.id }, transaction: t });
        if (!existing) {
          const err = new Error(`Module with id ${m.id} not found`);
          err.code = 'VALIDATION_ERROR';
          err.statusCode = 400;
          throw err;
        }
        await existing.update({
          project_id: project.id,
          name: typeof m.name !== 'undefined' ? m.name : existing.name,
          description: typeof m.description !== 'undefined' ? m.description : existing.description,
          custom_fields: typeof m.custom_fields !== 'undefined' ? m.custom_fields : existing.custom_fields,
          is_active: typeof m.is_active === 'boolean' ? m.is_active : existing.is_active,
        }, { transaction: t });

        savedModules.push({
          id: existing.id,
          projectId: existing.project_id,
          name: existing.name,
          description: existing.description,
        });
      } else {
        // create
        if (!m.name || !String(m.name).trim()) {
          const err = new Error('Module name is required for new modules');
          err.code = 'VALIDATION_ERROR';
          err.statusCode = 400;
          throw err;
        }
        const created = await Module.create({
          project_id: project.id,
          name: String(m.name).trim(),
          description: m.description || null,
          display_order: typeof m.display_order !== 'undefined' ? m.display_order : null,
          is_active: typeof m.is_active === 'boolean' ? m.is_active : true,
          custom_fields: m.custom_fields || null,
          created_by: userId || null,
        }, { transaction: t });

        savedModules.push({
          id: created.id,
          projectId: created.project_id,
          name: created.name,
          description: created.description,
        });
      }
    }
  });

  return { saved: savedModules, count: savedModules.length };
}

/**
 * HELPERS
 */
function formatProjectResponse(project) {
  return {
    id: project.id,
    name: project.name,
    projectCode: project.project_code,
    appUrl: project.app_url_or_name,
    domain: project.domain,
    subdomain: project.subdomain,
    description: project.description,
    status: project.status,
    createdBy: project.created_by,
    createdAt: project.created_at,
    updatedAt: project.updated_at,
  };
}

async function formatProjectResponseWithDefectCount(project) {
  let defectCount = 0;
  
  // Try to count defects, but handle if Defect model doesn't exist
  try {
    defectCount = await Defect.count({ where: { project_id: project.id } });
  } catch (err) {
    console.warn('Defect count unavailable:', err.message);
    defectCount = 0;
  }

  return {
    id: project.id,
    name: project.name,
    projectCode: project.project_code,
    appUrl: project.app_url_or_name,
    domain: project.domain,
    subdomain: project.subdomain,
    description: project.description,
    status: project.status,
    defects: defectCount,
    createdBy: project.created_by,
    createdByName: 'System',
    createdAt: project.created_at,
    updatedAt: project.updated_at,
  };
}

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectDefectsCount,
  createModules,
  saveModules,
};
