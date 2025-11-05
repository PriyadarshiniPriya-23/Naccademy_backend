const { query } = require('../../config/db');

exports.getSummary = async ({ projectId }) => {
  let projectFilterSql = '';
  const projectParams = [];

  if (projectId) {
    projectParams.push(projectId);
    projectFilterSql = 'WHERE id = $1';
  }

  // Projects
  const totalProjectsRes = await query(
    `SELECT COUNT(*) AS count FROM projects ${projectFilterSql}`,
    projectParams
  );
  const activeProjectsRes = await query(
    `SELECT COUNT(*) AS count FROM projects ${projectFilterSql ? projectFilterSql + ' AND status = $2' : 'WHERE status = $1'}`,
    projectFilterSql ? [...projectParams, 'ACTIVE'] : ['ACTIVE']
  );

  const totalProjects = parseInt(totalProjectsRes.rows[0].count || '0', 10);
  const activeProjects = parseInt(activeProjectsRes.rows[0].count || '0', 10);

  // Testcases
  let testcaseSql = `
    SELECT COUNT(*) AS count
    FROM testcases t
    JOIN modules m ON t.module_id = m.id
  `;
  const testcaseParams = [];
  if (projectId) {
    testcaseParams.push(projectId);
    testcaseSql += ' WHERE m.project_id = $1';
  }
  const totalTestcasesRes = await query(testcaseSql, testcaseParams);
  const totalTestcases = parseInt(totalTestcasesRes.rows[0].count || '0', 10);

  // Executions
  let executionsSql = `
    SELECT e.status, COUNT(*) AS count
    FROM test_executions e
    JOIN test_runs r ON e.test_run_id = r.id
  `;
  const execParams = [];
  if (projectId) {
    execParams.push(projectId);
    executionsSql += ' WHERE r.project_id = $1';
  }
  executionsSql += ' GROUP BY e.status';

  const executionsRes = await query(executionsSql, execParams);

  const statusBreakdown = {
    PASS: 0,
    FAIL: 0,
    BLOCKED: 0,
    NOT_EXECUTED: 0
  };

  for (const row of executionsRes.rows) {
    const status = row.status || 'NOT_EXECUTED';
    const count = parseInt(row.count || '0', 10);
    if (statusBreakdown[status] !== undefined) {
      statusBreakdown[status] += count;
    }
  }

  const totalExecuted =
    statusBreakdown.PASS +
    statusBreakdown.FAIL +
    statusBreakdown.BLOCKED;

  const failureRate =
    totalExecuted === 0
      ? 0
      : (statusBreakdown.FAIL / totalExecuted) * 100;

  return {
    scope: projectId ? 'project' : 'global',
    projectId: projectId || null,
    projects: {
      total: totalProjects,
      active: activeProjects
    },
    testcases: {
      total: totalTestcases
    },
    executions: {
      totalExecuted,
      statusBreakdown,
      failureRate: Number(failureRate.toFixed(2))
    }
  };
};
