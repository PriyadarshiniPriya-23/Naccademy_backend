const { query } = require('../../config/db');

// Create a new project
exports.create = async ({
  projectCode,
  name,
  appUrlOrName,
  domain,
  subdomain,
  status,
  createdBy
}) => {
  if (!name) {
    throw new Error('name is required');
  }

  // Auto-generate project_code if not provided: PRJ-0001, PRJ-0002, ...
  let code = projectCode;
  if (!code) {
    const countRes = await query('SELECT COUNT(*)::int AS count FROM projects', []);
    const num = countRes.rows[0].count + 1;
    code = 'PRJ-' + String(num).padStart(4, '0');
  }

  const result = await query(
    `INSERT INTO projects (
      project_code,
      name,
      app_url_or_name,
      domain,
      subdomain,
      status,
      created_by
    )
    VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'ACTIVE'), $7)
    RETURNING *`,
    [
      code,
      name,
      appUrlOrName || null,
      domain || null,
      subdomain || null,
      status || null,
      createdBy
    ]
  );

  return result.rows[0];
};

// List all projects
exports.getAll = async () => {
  const result = await query(
    `SELECT p.*, u.name AS created_by_name
     FROM projects p
     LEFT JOIN users u ON p.created_by = u.id
     ORDER BY p.created_at DESC`
  );
  return result.rows;
};

// Get single project
exports.getById = async (id) => {
  const result = await query(
    `SELECT p.*, u.name AS created_by_name
     FROM projects p
     LEFT JOIN users u ON p.created_by = u.id
     WHERE p.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

// Update project
exports.update = async (id, data) => {
  const fields = [];
  const params = [];
  let idx = 1;

  const updatable = {
    projectCode: 'project_code',
    name: 'name',
    appUrlOrName: 'app_url_or_name',
    domain: 'domain',
    subdomain: 'subdomain',
    status: 'status'
  };

  for (const [key, value] of Object.entries(data)) {
    if (updatable[key] !== undefined) {
      fields.push(`${updatable[key]} = $${idx}`);
      params.push(value);
      idx++;
    }
  }

  if (fields.length === 0) {
    // nothing to update
    return await exports.getById(id);
  }

  params.push(id);

  const result = await query(
    `UPDATE projects
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${params.length}
     RETURNING *`,
    params
  );

  return result.rows[0] || null;
};

// Delete project
exports.remove = async (id) => {
  const result = await query(
    'DELETE FROM projects WHERE id = $1',
    [id]
  );
  return result.rowCount > 0;
};
