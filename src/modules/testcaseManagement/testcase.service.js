// src/modules/testcaseManagement/testcase.service.js
const { Testcase, Module, Project, Sequelize } = require('../../models');

// We can get the sequelize instance from any model
const sequelize = Testcase.sequelize;

/**
 * Helper: generate next test_case_id for a project, with retry bump
 * Format: <PROJECT_CODE>-TC001, -TC002, ...
 */
async function generateTestCaseId(projectId, retryCount = 0) {
  const MAX_RETRIES = 5;
  if (retryCount > MAX_RETRIES) {
    throw new Error('Max retries exceeded while generating test case ID');
  }

  // 1. Get project_code for given projectId
  const project = await Project.findByPk(projectId);
  const projectCode = project?.project_code || 'GEN';

  // 2. Get latest testcase for that project
  const lastTestcase = await Testcase.findOne({
    where: { project_id: projectId },
    order: [
      ['creation_date', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  let nextNum = 1;

  if (lastTestcase) {
    const lastId = lastTestcase.test_case_id || '';
    const match = lastId.match(/-TC(\d+)$/);
    const lastNum = match ? parseInt(match[1], 10) : 0;
    nextNum = lastNum + 1;
  }

  if (retryCount > 0) {
    nextNum += retryCount;
  }

  return `${projectCode}-TC${String(nextNum).padStart(3, '0')}`;
}

/**
 * Get all testcases with filters
 */
async function getAll({ projectId, moduleId, status }) {
  const where = {};

  if (projectId) where.project_id = projectId;
  if (moduleId) where.module_id = moduleId;
  if (status) where.status = status;

  const list = await Testcase.findAll({
    where,
    include: [
      { model: Module, as: 'module', attributes: ['id', 'name'] },
      { model: Project, as: 'project', attributes: ['id', 'name', 'project_code'] },
    ],
    order: [
      ['creation_date', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  // Flatten module/project like your old raw SQL
  return list.map((t) => {
    const json = t.toJSON();
    json.module_name = json.module ? json.module.name : null;
    json.project_name = json.project ? json.project.name : null;
    json.project_code = json.project ? json.project.project_code : null;
    delete json.module;
    delete json.project;
    return json;
  });
}

/**
 * Get executed testcases (Pass or Fail status)
 */
async function getExecuted({ projectId, moduleId, status }) {
  const where = {
    status: ['Pass', 'Fail'],
  };

  if (projectId) where.project_id = projectId;
  if (moduleId) where.module_id = moduleId;
  if (status && (status === 'Pass' || status === 'Fail')) {
    where.status = status;
  }

  const list = await Testcase.findAll({
    where,
    include: [
      { model: Module, as: 'module', attributes: ['id', 'name'] },
      { model: Project, as: 'project', attributes: ['id', 'name', 'project_code'] },
    ],
    order: [
      ['execution_date', 'DESC'],
      ['creation_date', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  return list.map((t) => {
    const json = t.toJSON();
    json.module_name = json.module ? json.module.name : null;
    json.project_name = json.project ? json.project.name : null;
    json.project_code = json.project ? json.project.project_code : null;
    delete json.module;
    delete json.project;
    return json;
  });
}

/**
 * Get non-executed testcases (Not Executed status)
 */
async function getNonExecuted({ projectId, moduleId }) {
  const where = {
    status: 'Not Executed',
  };

  if (projectId) where.project_id = projectId;
  if (moduleId) where.module_id = moduleId;

  const list = await Testcase.findAll({
    where,
    include: [
      { model: Module, as: 'module', attributes: ['id', 'name'] },
      { model: Project, as: 'project', attributes: ['id', 'name', 'project_code'] },
    ],
    order: [
      ['creation_date', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  return list.map((t) => {
    const json = t.toJSON();
    json.module_name = json.module ? json.module.name : null;
    json.project_name = json.project ? json.project.name : null;
    json.project_code = json.project ? json.project.project_code : null;
    delete json.module;
    delete json.project;
    return json;
  });
}

/**
 * Get execution summary for all ACTIVE projects
 * (Uses sequelize.query but no custom pg client)
 */
async function getExecutionSummary() {
  const [rows] = await sequelize.query(`
    SELECT 
      p.id as project_id,
      p.name as project_name,
      p.project_code,
      COUNT(t.id) as total_testcases,
      COUNT(CASE WHEN t.status IN ('Pass', 'Fail') THEN 1 END) as executed_count,
      COUNT(CASE WHEN t.status = 'Pass' THEN 1 END) as passed_count,
      COUNT(CASE WHEN t.status = 'Fail' THEN 1 END) as failed_count,
      COUNT(CASE WHEN t.status = 'Not Executed' THEN 1 END) as not_executed_count
    FROM projects p
    LEFT JOIN testcases t ON p.id = t.project_id
    WHERE p.status = 'ACTIVE'
    GROUP BY p.id, p.name, p.project_code
    HAVING COUNT(t.id) > 0
    ORDER BY p.name
  `);

  return rows;
}

/**
 * Get execution summary for a specific project
 */
async function getProjectExecutionStats(projectId) {
  const [rows] = await sequelize.query(
    `
    SELECT 
      p.id as project_id,
      p.name as project_name,
      p.project_code,
      COUNT(t.id) as total_testcases,
      COUNT(CASE WHEN t.status IN ('Pass', 'Fail') THEN 1 END) as executed_count,
      COUNT(CASE WHEN t.status = 'Pass' THEN 1 END) as passed_count,
      COUNT(CASE WHEN t.status = 'Fail' THEN 1 END) as failed_count,
      COUNT(CASE WHEN t.status = 'Not Executed' THEN 1 END) as not_executed_count
    FROM projects p
    LEFT JOIN testcases t ON p.id = t.project_id
    WHERE p.id = :projectId
    GROUP BY p.id, p.name, p.project_code
    `,
    {
      replacements: { projectId },
    }
  );

  if (rows.length === 0) {
    return {
      project_id: projectId,
      total_testcases: 0,
      executed_count: 0,
      passed_count: 0,
      failed_count: 0,
      not_executed_count: 0,
    };
  }

  return rows[0];
}

/**
 * Create new testcase with retry logic for duplicate test_case_id
 */
async function create(data, retryCount = 0) {
  const MAX_RETRIES = 5;

  const {
    projectId,
    moduleId,
    requirementId,
    testScenario,
    preRequisites,
    testSteps,
    expectedResult,
    actualResult,
    priority,
    status,
    testType,
    executionDate,
    buildVersion,
    testData,
    comments,
  } = data;

  if (!projectId) throw new Error('projectId is required');
  if (!moduleId) throw new Error('moduleId is required');
  if (!testScenario) throw new Error('testScenario is required');

  const testCaseId = await generateTestCaseId(projectId, retryCount);

  try {
    const testcase = await Testcase.create({
      test_case_id: testCaseId,
      project_id: projectId,
      module_id: moduleId,
      requirement_id: requirementId || null,
      test_scenario: testScenario,
      title: testScenario,
      pre_requisites: preRequisites || null,
      preconditions: preRequisites || null,
      test_steps: testSteps || [],
      expected_result: expectedResult || null,
      actual_result: actualResult || null,
      priority: priority || 'Medium / P2',
      status: status || 'Not Executed',
      test_type: testType || null,
      // creation_date: default in DB (CURRENT_DATE) or model
      execution_date: executionDate || null,
      build_version: buildVersion || null,
      test_data: testData || null,
      comments: comments || null,
    });

    return testcase.toJSON();
  } catch (err) {
    // Unique violation on test_case_id
    if (err.original?.code === '23505' && retryCount < MAX_RETRIES) {
      console.warn(
        `⚠ Duplicate test_case_id detected (${testCaseId}). Retry ${retryCount + 1}/${MAX_RETRIES}...`
      );
      await new Promise((resolve) =>
        setTimeout(resolve, Math.pow(2, retryCount) * 100)
      );
      return create(data, retryCount + 1);
    }

    if (err.original?.code === '23505' && retryCount >= MAX_RETRIES) {
      console.error('❌ Max retries reached for duplicate test_case_id');
      throw new Error(
        'Unable to generate unique test case ID after multiple attempts. Please try again.'
      );
    }

    console.error('❌ Error creating testcase:', err);
    throw err;
  }
}

/**
 * Get testcase by ID
 */
async function getById(id) {
  const testcase = await Testcase.findByPk(id, {
    include: [
      { model: Module, as: 'module', attributes: ['id', 'name'] },
      { model: Project, as: 'project', attributes: ['id', 'name', 'project_code'] },
    ],
  });

  if (!testcase) return null;

  const json = testcase.toJSON();
  json.module_name = json.module ? json.module.name : null;
  json.project_name = json.project ? json.project.name : null;
  json.project_code = json.project ? json.project.project_code : null;
  delete json.module;
  delete json.project;

  return json;
}

/**
 * Update testcase
 */
async function update(id, data) {
  const testcase = await Testcase.findByPk(id);
  if (!testcase) return null;

  const allowedFields = {
    moduleId: 'module_id',
    requirementId: 'requirement_id',
    testScenario: 'test_scenario',
    title: 'title',
    preRequisites: 'pre_requisites',
    preconditions: 'preconditions',
    testSteps: 'test_steps',
    expectedResult: 'expected_result',
    actualResult: 'actual_result',
    priority: 'priority',
    status: 'status',
    testType: 'test_type',
    executionDate: 'execution_date',
    buildVersion: 'build_version',
    testData: 'test_data',
    comments: 'comments',
  };

  const updates = {};

  for (const [key, value] of Object.entries(data)) {
    if (allowedFields[key]) {
      const column = allowedFields[key];
      if (key === 'testSteps') {
        updates[column] = value || [];
      } else {
        updates[column] = value;
      }
    }
  }

  if (Object.keys(updates).length === 0) {
    return testcase.toJSON();
  }

  updates.updated_at = new Date();

  await testcase.update(updates);
  return testcase.toJSON();
}

/**
 * Delete testcase
 */
async function remove(id) {
  const deletedCount = await Testcase.destroy({
    where: { id },
  });
  return deletedCount > 0;
}

/**
 * Bulk create testcases
 */
async function bulkCreate(testcases) {
  const results = [];
  for (const tc of testcases) {
    try {
      const created = await create(tc);
      results.push(created);
    } catch (err) {
      console.error('❌ Failed to create testcase:', err.message);
      results.push({ error: err.message, data: tc });
    }
  }
  return results;
}

/**
 * Get testcase statistics
 */
async function getStats(projectId) {
  const [rows] = await sequelize.query(
    `
    SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'Pass' THEN 1 END) as passed,
      COUNT(CASE WHEN status = 'Fail' THEN 1 END) as failed,
      COUNT(CASE WHEN status = 'Not Executed' THEN 1 END) as not_executed,
      COUNT(CASE WHEN status = 'Blocked' THEN 1 END) as blocked
    FROM testcases
    WHERE project_id = :projectId
    `,
    {
      replacements: { projectId },
    }
  );

  return (
    rows[0] || {
      total: 0,
      passed: 0,
      failed: 0,
      not_executed: 0,
      blocked: 0,
    }
  );
}

module.exports = {
  generateTestCaseId,
  getAll,
  getExecuted,
  getNonExecuted,
  getExecutionSummary,
  getProjectExecutionStats,
  create,
  getById,
  update,
  remove,
  bulkCreate,
  getStats,
};
