// src/modules/projectManagement/project.service.js
const {
  Project,
  Module,
  Testcase,
  User,
  Sequelize,
} = require('../../models');

// CREATE (Sequelize version, but same API as old service)
async function create({
  projectCode,
  name,
  appUrlOrName,
  domain,
  subdomain,
  status,
  createdBy,
}) {
  // 0. Basic validation
  if (!name) {
    const err = new Error('name is required');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  // 1. Auto-generate project_code if not provided: PRJ-0001, PRJ-0002, ...
  let code = projectCode;
  if (!code) {
    const count = await Project.count();
    const num = count + 1;
    code = 'PRJ-' + String(num).padStart(4, '0');
  }

  // 2. Create project via Sequelize
  const project = await Project.create({
    project_code: code,
    name,
    app_url_or_name: appUrlOrName || null,
    domain: domain || null,
    subdomain: subdomain || null,
    status: status || 'ACTIVE',
    created_by: createdBy || null,
  });

  // If you want to return same shape as getAll (with created_by_name),
  // you can reload with the creator included:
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

// GET ALL (with modules + testcases + created_by_name like old query)
async function getAll() {
  const projects = await Project.findAll({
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

  // add created_by_name to match old raw query
  return projects.map((p) => {
    const json = p.toJSON();
    json.created_by_name = json.creator ? json.creator.name : null;
    delete json.creator;
    return json;
  });
}

// Get single project
async function getById(id) {
  const project = await Project.findByPk(id, {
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

// UPDATE (same API as old: data has camelCase keys)
async function update(id, data) {
  const project = await Project.findByPk(id);
  if (!project) return null;

  const mapping = {
    projectCode: 'project_code',
    name: 'name',
    appUrlOrName: 'app_url_or_name',
    domain: 'domain',
    subdomain: 'subdomain',
    status: 'status',
  };

  const updates = {};
  for (const [camelKey, columnName] of Object.entries(mapping)) {
    if (Object.prototype.hasOwnProperty.call(data, camelKey)) {
      updates[columnName] = data[camelKey];
    }
  }

  if (Object.keys(updates).length === 0) {
    // nothing to update – just return current project
    return project;
  }

  updates.updated_at = new Date();

  await project.update(updates);
  return project;
}

// DELETE
async function remove(id) {
  const deletedCount = await Project.destroy({
    where: { id },
  });

  return deletedCount > 0;
}

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
};


