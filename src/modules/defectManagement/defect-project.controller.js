const service = require('./defect-project.service');
const { success, error } = require('../../utils/response');

/**
 * CREATE PROJECT FOR DEFECT MANAGEMENT
 * POST /api/defectmanagement/projects
 */
exports.createProject = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    const data = await service.createProject({
      ...req.body,
      createdBy: userId,
    });
    
    return success(res, data, 201);
  } catch (err) {
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message || 'Validation error', err.statusCode || 400);
    }
    if (err.code === 'PROJECT_CODE_EXISTS') {
      return error(res, err.message || 'Project code already exists', err.statusCode || 400);
    }
    next(err);
  }
};

/**
 * GET ALL PROJECTS FOR DEFECT MANAGEMENT
 * GET /api/defectmanagement/projects
 */
exports.getAllProjects = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    const { search, status, page, limit } = req.query;
    const data = await service.getAllProjects(userId, {
      search,
      status,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
    });
    
    return success(res, data, 200);
  } catch (err) {
    next(err);
  }
};

/**
 * GET PROJECT BY ID OR PROJECT CODE
 * GET /api/defectmanagement/projects/:projectId
 */
exports.getProjectById = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    const data = await service.getProjectById(req.params.projectId, userId);
    
    if (!data) {
      return error(res, 'Project not found', 404);
    }
    
    return success(res, data, 200);
  } catch (err) {
    next(err);
  }
};

/**
 * UPDATE PROJECT
 * PUT /api/defectmanagement/projects/:projectId
 */
exports.updateProject = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    const data = await service.updateProject(req.params.projectId, req.body, userId);
    
    if (!data) {
      return error(res, 'Project not found', 404);
    }
    
    return success(res, data, 200);
  } catch (err) {
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message || 'Validation error', err.statusCode || 400);
    }
    next(err);
  }
};

/**
 * DELETE PROJECT
 * DELETE /api/defectmanagement/projects/:projectId
 */
exports.deleteProject = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    await service.deleteProject(req.params.projectId, userId);
    
    return success(res, { message: 'Project deleted successfully' }, 200);
  } catch (err) {
    if (err.code === 'NOT_FOUND') {
      return error(res, 'Project not found', 404);
    }
    next(err);
  }
};

/**
 * GET PROJECT DEFECTS COUNT
 * GET /api/defectmanagement/projects/:projectId/defects-count
 */
exports.getProjectDefectsCount = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    const data = await service.getProjectDefectsCount(req.params.projectId, userId);
    
    return success(res, data, 200);
  } catch (err) {
    next(err);
  }
};

/**
 * CREATE MODULES FOR A PROJECT
 * POST /api/defectmanagement/projects/:projectId/modules
 * Accepts:
 * - body: { modules: [ { name, description, display_order, custom_fields } ] }
 * - or single module payload { name, description, display_order?, custom_fields? }
 */
exports.createModulesForProject = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    const projectId = req.params.projectId;
    const payload = req.body;

    const modules = await service.createModules(projectId, payload, userId);
    return success(res, modules, 201);
  } catch (err) {
    if (err.code === 'NOT_FOUND') {
      return error(res, 'Project not found', 404);
    }
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message || 'Validation error', err.statusCode || 400);
    }
    next(err);
  }
};

/**
 * SAVE/BULK ASSIGN MODULES FOR A PROJECT
 * POST /api/defectmanagement/projects/:projectId/modules/save
 * Accepts:
 * - body: { modules: [ { id?, name, description?, custom_fields?, display_order? } ] }
 * Behavior:
 * - if module object contains id -> updates/assigns it to this project
 * - if module object has no id -> creates new module under this project
 */
exports.saveModulesForProject = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    if (!userId) {
      return error(res, 'User authentication required', 401);
    }

    const projectId = req.params.projectId;
    const { modules } = req.body;

    if (!Array.isArray(modules) || modules.length === 0) {
      const vErr = new Error('Modules array is required');
      vErr.code = 'VALIDATION_ERROR';
      vErr.statusCode = 400;
      throw vErr;
    }

    const result = await service.saveModules(projectId, modules, userId);
    return success(res, result, 200);
  } catch (err) {
    if (err.code === 'NOT_FOUND') {
      return error(res, 'Project not found', 404);
    }
    if (err.code === 'VALIDATION_ERROR') {
      return error(res, err.message || 'Validation error', err.statusCode || 400);
    }
    next(err);
  }
};