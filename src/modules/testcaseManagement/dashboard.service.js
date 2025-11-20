const { Op } = require('sequelize');
const { Project, Testcase, Module } = require('../../models');

exports.getSummary = async ({ projectId }) => {
  const projectWhere = {};
  if (projectId) {
    projectWhere.id = projectId;
  }

  // Projects
  const totalProjects = await Project.count({ where: projectWhere });
  const activeProjects = await Project.count({
    where: { ...projectWhere, status: 'ACTIVE' }
  });

  // Testcases
  let testcaseWhere = {};
  if (projectId) {
    const modules = await Module.findAll({
      where: { project_id: projectId },
      attributes: ['id']
    });
    const moduleIds = modules.map(m => m.id);
    testcaseWhere.module_id = { [Op.in]: moduleIds };
  }

  const totalTestcases = await Testcase.count({ where: testcaseWhere });

  // Executions - commenting out since we don't have test runs yet
  const statusBreakdown = {
    PASS: 0,
    FAIL: 0,
    BLOCKED: 0,
    NOT_EXECUTED: 0
  };

  const totalExecuted = 0;
  const failureRate = 0;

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
