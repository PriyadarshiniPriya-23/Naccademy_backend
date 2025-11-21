const { Defect, Project, Module, Testcase, User } = require('../../models');
const sequelize = Defect.sequelize;

/**
 * Generate next defect_id for a project
 * Format: <PROJECT_CODE>-BUG001, -BUG002, ...
 */
async function generateDefectId(projectId, retryCount = 0) {
  const MAX_RETRIES = 5;
  if (retryCount > MAX_RETRIES) {
    throw new Error('Max retries exceeded while generating defect ID');
  }

  const project = await Project.findByPk(projectId);
  const projectCode = project?.project_code || 'GEN';

  const lastDefect = await Defect.findOne({
    where: { project_id: projectId },
    order: [['created_at', 'DESC'], ['id', 'DESC']],
  });

  let nextNum = 1;

  if (lastDefect) {
    const lastId = lastDefect.defect_id || '';
    const match = lastId.match(/-BUG(\d+)$/);
    const lastNum = match ? parseInt(match[1], 10) : 0;
    nextNum = lastNum + 1;
  }

  if (retryCount > 0) {
    nextNum += retryCount;
  }

  return `${projectCode}-BUG${String(nextNum).padStart(3, '0')}`;
}

/**
 * Create a new defect
 */
async function create(data, retryCount = 0) {
  const MAX_RETRIES = 5;

  const {
    projectId,
    moduleId,
    testcaseId,
    summary,
    description,
    severity,
    priority,
    status,
    reportedBy,
    assignedTo,
    platformType,
    os,
    browserInfo,
    environment,
    applicationUrl,
    stepsToReproduce,
    actualResult,
    expectedResult,
    defectVideoUrl,
    screenshots,
    buildVersion,
    additionalNotes,
  } = data;

  if (!projectId) throw new Error('projectId is required');
  if (!summary) throw new Error('summary is required');

  const defectId = await generateDefectId(projectId, retryCount);

  try {
    const defect = await Defect.create({
      defect_id: defectId,
      project_id: projectId,
      module_id: moduleId || null,
      testcase_id: testcaseId || null,
      summary,
      description: description || null,
      severity: severity || 'S3',
      priority: priority || 'P2',
      status: status || 'Open',
      reported_by: reportedBy || null,
      assigned_to: assignedTo || null,
      platform_type: platformType || null,
      os: os || null,
      browser_info: browserInfo || null,
      environment: environment || null,
      application_url: applicationUrl || null,
      steps_to_reproduce: stepsToReproduce || null,
      actual_result: actualResult || null,
      expected_result: expectedResult || null,
      defect_video_url: defectVideoUrl || null,
      screenshots: screenshots || null,
      build_version: buildVersion || null,
      additional_notes: additionalNotes || null,
    });

    return defect.toJSON();
  } catch (err) {
    if (err.original?.code === '23505' && retryCount < MAX_RETRIES) {
      console.warn(`⚠ Duplicate defect_id detected (${defectId}). Retry ${retryCount + 1}/${MAX_RETRIES}...`);
      await new Promise((resolve) => setTimeout(resolve, Math.pow(2, retryCount) * 100));
      return create(data, retryCount + 1);
    }

    if (err.original?.code === '23505' && retryCount >= MAX_RETRIES) {
      throw new Error('Unable to generate unique defect ID after multiple attempts. Please try again.');
    }

    throw err;
  }
}

/**
 * Get all defects with filters
 */
async function getAll({ projectId, moduleId, status, severity, priority, assignedTo }) {
  const where = {};

  if (projectId) where.project_id = projectId;
  if (moduleId) where.module_id = moduleId;
  if (status) where.status = status;
  if (severity) where.severity = severity;
  if (priority) where.priority = priority;
  if (assignedTo) where.assigned_to = assignedTo;

  const defects = await Defect.findAll({
    where,
    include: [
      { model: Project, as: 'project', attributes: ['id', 'name', 'project_code'] },
      { model: Module, as: 'module', attributes: ['id', 'name'] },
      { model: Testcase, as: 'testcase', attributes: ['id', 'test_case_id', 'title'] },
      { model: User, as: 'reporter', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
    ],
    order: [['created_at', 'DESC']],
  });

  return defects.map((d) => {
    const json = d.toJSON();
    json.project_name = json.project?.name;
    json.project_code = json.project?.project_code;
    json.module_name = json.module?.name;
    json.testcase_title = json.testcase?.title;
    json.reporter_name = json.reporter?.name;
    json.assignee_name = json.assignee?.name;
    delete json.project;
    delete json.module;
    delete json.testcase;
    delete json.reporter;
    delete json.assignee;
    return json;
  });
}

/**
 * Get defect by ID
 */
async function getById(id) {
  const defect = await Defect.findByPk(id, {
    include: [
      { model: Project, as: 'project', attributes: ['id', 'name', 'project_code'] },
      { model: Module, as: 'module', attributes: ['id', 'name'] },
      { model: Testcase, as: 'testcase', attributes: ['id', 'test_case_id', 'title'] },
      { model: User, as: 'reporter', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
    ],
  });

  if (!defect) return null;

  const json = defect.toJSON();
  json.project_name = json.project?.name;
  json.project_code = json.project?.project_code;
  json.module_name = json.module?.name;
  json.testcase_title = json.testcase?.title;
  json.reporter_name = json.reporter?.name;
  json.assignee_name = json.assignee?.name;
  delete json.project;
  delete json.module;
  delete json.testcase;
  delete json.reporter;
  delete json.assignee;

  return json;
}

/**
 * Update defect
 */
async function update(id, data) {
  const defect = await Defect.findByPk(id);
  if (!defect) return null;

  const allowedFields = {
    moduleId: 'module_id',
    testcaseId: 'testcase_id',
    summary: 'summary',
    description: 'description',
    severity: 'severity',
    priority: 'priority',
    status: 'status',
    assignedTo: 'assigned_to',
    platformType: 'platform_type',
    os: 'os',
    browserInfo: 'browser_info',
    environment: 'environment',
    applicationUrl: 'application_url',
    stepsToReproduce: 'steps_to_reproduce',
    actualResult: 'actual_result',
    expectedResult: 'expected_result',
    defectVideoUrl: 'defect_video_url',
    screenshots: 'screenshots',
    buildVersion: 'build_version',
    additionalNotes: 'additional_notes',
    rootCause: 'root_cause',
    resolutionNotes: 'resolution_notes',
    resolvedDate: 'resolved_date',
  };

  const updates = {};

  for (const [key, value] of Object.entries(data)) {
    if (allowedFields[key]) {
      updates[allowedFields[key]] = value;
    }
  }

  if (Object.keys(updates).length === 0) {
    return defect.toJSON();
  }

  // Auto-set resolved_date when status changes to Closed
  if (updates.status === 'Closed' && !updates.resolved_date) {
    updates.resolved_date = new Date();
  }

  updates.updated_at = new Date();

  await defect.update(updates);
  return defect.toJSON();
}

/**
 * Delete defect
 */
async function remove(id) {
  const deletedCount = await Defect.destroy({
    where: { id },
  });
  return deletedCount > 0;
}

/**
 * Get defect statistics
 */
async function getStats(projectId) {
  const where = {};
  if (projectId) where.project_id = projectId;

  const [rows] = await sequelize.query(
    `
    SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'Open' THEN 1 END) as open,
      COUNT(CASE WHEN status = 'In Progress' THEN 1 END) as in_progress,
      COUNT(CASE WHEN status = 'Ready to Test' THEN 1 END) as ready_to_test,
      COUNT(CASE WHEN status = 'Reopen' THEN 1 END) as reopen,
      COUNT(CASE WHEN status = 'Closed' THEN 1 END) as closed,
      COUNT(CASE WHEN severity = 'S1' THEN 1 END) as blocker,
      COUNT(CASE WHEN severity = 'S2' THEN 1 END) as critical,
      COUNT(CASE WHEN severity = 'S3' THEN 1 END) as major,
      COUNT(CASE WHEN severity = 'S4' THEN 1 END) as minor
    FROM defects
    ${projectId ? 'WHERE project_id = :projectId' : ''}
    `,
    {
      replacements: { projectId },
    }
  );

  return rows[0] || {
    total: 0,
    open: 0,
    in_progress: 0,
    ready_to_test: 0,
    reopen: 0,
    closed: 0,
    blocker: 0,
    critical: 0,
    major: 0,
    minor: 0,
  };
}

/**
 * Bulk create defects
 */
async function bulkCreate(defects) {
  const results = [];
  for (const defect of defects) {
    try {
      const created = await create(defect);
      results.push(created);
    } catch (err) {
      console.error('❌ Failed to create defect:', err.message);
      results.push({ error: err.message, data: defect });
    }
  }
  return results;
}

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
  getStats,
  bulkCreate,
};
