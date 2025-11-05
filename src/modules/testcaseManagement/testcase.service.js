const { query } = require('../../config/db');

exports.getAll = async ({ projectId, moduleId }) => {
  let sql = `
    SELECT t.*
    FROM testcases t
    JOIN modules m ON t.module_id = m.id
  `;
  const params = [];
  const conditions = [];

  if (projectId) {
    params.push(projectId);
    conditions.push(`m.project_id = $${params.length}`);
  }

  if (moduleId) {
    params.push(moduleId);
    conditions.push(`t.module_id = $${params.length}`);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY t.created_at DESC';

  const result = await query(sql, params);
  return result.rows;
};

exports.create = async (data) => {
  const { moduleId, title, preconditions, priority, status, automationStatus } = data;

  if (!moduleId || !title) {
    throw new Error('moduleId and title are required');
  }

  const result = await query(
    `INSERT INTO testcases (module_id, title, preconditions, priority, status, automation_status)
     VALUES ($1, $2, $3, COALESCE($4, 'MEDIUM'), COALESCE($5, 'DRAFT'), COALESCE($6, 'MANUAL'))
     RETURNING *`,
    [moduleId, title, preconditions || null, priority || null, status || null, automationStatus || null]
  );

  return result.rows[0];
};

exports.getById = async (id) => {
  const result = await query(
    `SELECT t.*
     FROM testcases t
     WHERE t.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

exports.update = async (id, data) => {
  const fields = [];
  const params = [];
  let idx = 1;

  for (const [key, value] of Object.entries(data)) {
    if (['moduleId', 'title', 'preconditions', 'priority', 'status', 'automationStatus'].includes(key)) {
      let column = key;
      if (key === 'moduleId') column = 'module_id';
      if (key === 'automationStatus') column = 'automation_status';
      fields.push(`${column} = $${idx}`);
      params.push(value);
      idx++;
    }
  }

  if (fields.length === 0) {
    return null;
  }

  params.push(id);

  const result = await query(
    `UPDATE testcases
     SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${params.length}
     RETURNING *`,
    params
  );

  return result.rows[0] || null;
};

exports.remove = async (id) => {
  const result = await query('DELETE FROM testcases WHERE id = $1', [id]);
  return result.rowCount > 0;
};
