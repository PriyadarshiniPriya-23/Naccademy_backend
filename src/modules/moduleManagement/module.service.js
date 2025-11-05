const { query } = require('../../config/db');

// helper: resolve a projectId that might be a uuid or a project_code (e.g. "PRJ001")
async function resolveProjectId(projectId) {
  if (!projectId) {
    throw new Error('projectId is required');
  }

  // Simple UUID regex
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  // If it already looks like a UUID, use it directly
  if (uuidRegex.test(projectId)) {
    return projectId;
  }

  // Otherwise treat it as project_code (e.g. "PRJ001")
  const projRes = await query(
    'SELECT id FROM projects WHERE project_code = $1',
    [projectId]
  );

  if (projRes.rows.length === 0) {
    throw new Error('Project not found for given projectId/project_code');
  }

  return projRes.rows[0].id; // actual uuid
}

// Create a module
exports.create = async ({ projectId, name, description }) => {
  if (!projectId || !name) {
    throw new Error('projectId and name are required');
  }

  // allow projectId to be either uuid or project_code like "PRJ001"
  const dbProjectId = await resolveProjectId(projectId);

  const result = await query(
    `INSERT INTO modules (project_id, name, description)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [dbProjectId, name, description || null]
  );

  return result.rows[0];
};

// List modules (optionally filter by projectId)
exports.getAll = async ({ projectId }) => {
  let sql = 'SELECT * FROM modules';
  const params = [];

  if (projectId) {
    const dbProjectId = await resolveProjectId(projectId);
    params.push(dbProjectId);
    sql += ' WHERE project_id = $1';
  }

  sql += ' ORDER BY created_at DESC';

  const result = await query(sql, params);
  return result.rows;
};

// Get one module
exports.getById = async (id) => {
  const result = await query('SELECT * FROM modules WHERE id = $1', [id]);
  return result.rows[0] || null;
};

// Update module
exports.update = async (id, data) => {
  const fields = [];
  const params = [];
  let idx = 1;

  const updatable = {
    projectId: 'project_id',
    name: 'name',
    description: 'description',
  };

  // If projectId is present in data, resolve it first
  if (data.projectId) {
    data = {
      ...data,
      projectId: await resolveProjectId(data.projectId),
    };
  }

  for (const [key, value] of Object.entries(data)) {
    if (updatable[key] !== undefined) {
      fields.push(`${updatable[key]} = $${idx}`);
      params.push(value);
      idx++;
    }
  }

  if (fields.length === 0) {
    return await exports.getById(id);
  }

  params.push(id);

  const result = await query(
    `UPDATE modules
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${params.length}
     RETURNING *`,
    params
  );

  return result.rows[0] || null;
};

// Delete module
exports.remove = async (id) => {
  const result = await query('DELETE FROM modules WHERE id = $1', [id]);
  return result.rowCount > 0;
};
