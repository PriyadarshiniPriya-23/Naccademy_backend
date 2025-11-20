// src/modules/dashboard/dashboard.service.js (or similar)

const {
  Project,
  Testcase,
  TestExecution,
  TestRun,
  Sequelize,
} = require('../../models');

/**
 * Get global or per-project summary
 * @param {Object} params
 * @param {number|string} [params.projectId] - optional numeric project id
 */
exports.getSummary = async ({ projectId }) => {
  // Normalize projectId (we assume numeric DB id now)
  const hasProjectFilter = projectId !== undefined && projectId !== null && String(projectId).trim() !== '';
  const projectIdNum = hasProjectFilter ? parseInt(projectId, 10) : null;

  // -------- Projects --------
  const projectWhere = {};
  if (hasProjectFilter) {
    projectWhere.id = projectIdNum;
  }

  const [totalProjects, activeProjects] = await Promise.all([
    Project.count({ where: projectWhere }),
    Project.count({
      where: {
        ...projectWhere,
        status: 'ACTIVE',
      },
    }),
  ]);

  // -------- Testcases --------
  // Simpler than the old JOIN m.project_id: we rely on testcases.project_id
  const testcaseWhere = {};
  if (hasProjectFilter) {
    testcaseWhere.project_id = projectIdNum;
  }

  const totalTestcases = await Testcase.count({ where: testcaseWhere });

  // -------- Executions (from test_executions + test_runs) --------
  const execWhere = {};
  if (hasProjectFilter) {
    // filter by related testRun.project_id
    execWhere['$testRun.project_id$'] = projectIdNum;
  }

  const executionsRes = await TestExecution.findAll({
    where: execWhere,
    include: [
      {
        model: TestRun,
        as: 'testRun',
        attributes: [], // we don't need fields, only for filtering
      },
    ],
    attributes: [
      'status',
      [Sequelize.fn('COUNT', Sequelize.col('*')), 'count'],
    ],
    group: ['status'],
    raw: true,
  });

  const statusBreakdown = {
    PASS: 0,
    FAIL: 0,
    BLOCKED: 0,
    NOT_EXECUTED: 0,
  };

  for (const row of executionsRes) {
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
    scope: hasProjectFilter ? 'project' : 'global',
    projectId: hasProjectFilter ? projectIdNum : null,
    projects: {
      total: totalProjects,
      active: activeProjects,
    },
    testcases: {
      total: totalTestcases,
    },
    executions: {
      totalExecuted,
      statusBreakdown,
      failureRate: Number(failureRate.toFixed(2)),
    },
  };
};
