// src/modules/projectManagement/project.service.js
const {
  Project,
  Module,
  Testcase,
  User,
  Sequelize,
} = require('../../models');

// CREATE
async function create({
  projectCode,
  name,
  appUrlOrName,
  domain,
  subdomain,
  status,
  createdBy,
  description,
}) {
  // 0. Basic validation
  if (!name) {
    const err = new Error('name is required');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  // 1. Auto-generate project_code if not provided
  let code = projectCode;

  if (!code) {
    const latest = await Project.findOne({
      order: [["project_code", "DESC"]],
      attributes: ["project_code"]
    });

    let nextNumber = 1;

    if (latest && latest.project_code) {
      const parts = latest.project_code.split("-");
      const num = parseInt(parts[1], 10);
      nextNumber = num + 1;
    }

    code = "PRJ-" + String(nextNumber).padStart(4, "0");
  }

  // 2. Create project with new fields
  const project = await Project.create({
    project_code: code,
    name,
    app_url_or_name: appUrlOrName || null,
    domain: domain || null,
    subdomain: subdomain || null,
    status: status || 'ACTIVE',
    created_by: createdBy || null,
    description: description || null,
    project_type: 'PERSONAL', // Always PERSONAL when created by user
    is_assigned: false,
    assigned_to: null,
  });

  const withCreator = await Project.findByPk(project.id, {
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['name'],
      },
    ],
  });

  const json = withCreator.toJSON();
  json.created_by_name = json.creator ? json.creator.name : null;
  delete json.creator;

  return json;
}

// GET ALL - Filter by type and user

// GET ALL - Filter by type and user
// src/modules/projectManagement/project.service.js

async function getAll(userId, queryParams = {}) {
  if (!userId) {
    const err = new Error('User ID is required');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  // ✅ Get user to check role
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const { type } = queryParams;
  let whereClause = {};

  // ✅ ADMIN: Can see ALL projects
  if (user.role === 'ADMIN') {
    if (type === 'personal') {
      // Admin viewing personal projects only
      whereClause = {
        created_by: userId,
        project_type: 'PERSONAL'
      };
    } else if (type === 'assigned') {
      // Admin viewing assigned projects (projects they assigned to others)
      whereClause = {
        project_type: 'ASSIGNED',
        is_assigned: true
      };
    } else {
      // Admin viewing all projects
      whereClause = {}; // No filter - see everything
    }
  }
  // ✅ ENROLLED: Can see personal + assigned projects
  else if (user.role === 'ENROLLED') {
    if (type === 'personal') {
      whereClause = {
        created_by: userId,
        project_type: 'PERSONAL'
      };
    } else if (type === 'assigned') {
      whereClause = {
        assigned_to: userId,
        project_type: 'ASSIGNED',
        is_assigned: true
      };
    } else {
      // Default: personal projects
      whereClause = {
        created_by: userId,
        project_type: 'PERSONAL'
      };
    }
  }
  // ✅ NON_ENROLLED: Can only see their own personal projects
  else if (user.role === 'NON_ENROLLED') {
    whereClause = {
      created_by: userId,
      project_type: 'PERSONAL'
    };
  }

  const projects = await Project.findAll({
    where: whereClause,
    order: [['created_at', 'DESC']],
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['name'],
      },
      {
        model: Module,
        as: 'modules',
        include: [{ model: Testcase, as: 'testcases' }],
      },
    ],
  });

  return projects.map((p) => {
    const json = p.toJSON();
    json.created_by_name = json.creator ? json.creator.name : null;
    delete json.creator;
    return json;
  });
}
// Get single project - Check access rights
async function getById(id, userId) {
  const project = await Project.findOne({
    where: {
      id,
      [Sequelize.Op.or]: [
        { created_by: userId }, // User's own project
        { assigned_to: userId }  // Assigned to user
      ]
    },
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['name'],
      },
      {
        model: Module,
        as: 'modules',
        include: [{ model: Testcase, as: 'testcases' }],
      },
    ],
  });

  if (!project) return null;

  const json = project.toJSON();
  json.created_by_name = json.creator ? json.creator.name : null;
  delete json.creator;

  return json;
}

// UPDATE - Only allow updating own PERSONAL projects
async function update(id, data, userId) {
  const project = await Project.findOne({
    where: {
      id,
      created_by: userId,
      project_type: 'PERSONAL' // Can't update assigned projects
    }
  });

  if (!project) return null;

  const mapping = {
    projectCode: 'project_code',
    name: 'name',
    appUrlOrName: 'app_url_or_name',
    domain: 'domain',
    subdomain: 'subdomain',
    status: 'status',
    description: 'description',
  };

  const updates = {};
  for (const [camelKey, columnName] of Object.entries(mapping)) {
    if (Object.prototype.hasOwnProperty.call(data, camelKey)) {
      updates[columnName] = data[camelKey];
    }
  }

  if (Object.keys(updates).length === 0) {
    return project;
  }

  updates.updated_at = new Date();

  await project.update(updates);
  return project;
}

// DELETE - Only allow deleting own PERSONAL projects
async function remove(id, userId) {
  const deletedCount = await Project.destroy({
    where: {
      id,
      created_by: userId,
      project_type: 'PERSONAL' // Can't delete assigned projects
    }
  });

  return deletedCount > 0;
}

// ADMIN: ASSIGN PROJECT TO ENROLLED USER
async function assignProjectToUser(projectId, targetUserId) {
  const sourceProject = await Project.findByPk(projectId);
  
  if (!sourceProject) {
    const err = new Error('Project not found');
    err.code = 'NOT_FOUND';
    err.statusCode = 404;
    throw err;
  }

  // Check if target user exists and is ENROLLED
  const targetUser = await User.findByPk(targetUserId);
  if (!targetUser) {
    const err = new Error('Target user not found');
    err.code = 'NOT_FOUND';
    err.statusCode = 404;
    throw err;
  }

  if (targetUser.role !== 'ENROLLED') {
    const err = new Error('Can only assign projects to ENROLLED users');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  // Create assigned copy of the project
  const assignedProject = await Project.create({
    project_code: sourceProject.project_code + '-ASSIGNED',
    name: sourceProject.name,
    app_url_or_name: sourceProject.app_url_or_name,
    domain: sourceProject.domain,
    subdomain: sourceProject.subdomain,
    status: sourceProject.status,
    description: sourceProject.description,
    created_by: sourceProject.created_by,
    project_type: 'ASSIGNED',
    is_assigned: true,
    assigned_to: targetUserId,
  });

  return assignedProject;
}

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
  assignProjectToUser,
};