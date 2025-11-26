// src/modules/moduleManagement/module.controller.js
const moduleService = require('./module.service');

exports.create = async (req, res) => {
  try {
    const createdBy = req.user?.id || req.user?.userId;
    
    if (!createdBy) {
      return res.status(401).json({ 
        success: false, 
        message: 'User authentication required' 
      });
    }
    
    const module = await moduleService.create({
      ...req.body,
      createdBy
    });
    
    res.status(201).json({ success: true, data: module });
  } catch (error) {
    console.error('Error creating module:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.createBulk = async (req, res) => {
  try {
    const { projectId, modules } = req.body;
    
    if (!projectId || !modules) {
      return res.status(400).json({ 
        success: false, 
        message: 'projectId and modules are required' 
      });
    }
    
    const createdBy = req.user?.id || req.user?.userId;
    
    if (!createdBy) {
      return res.status(401).json({ 
        success: false, 
        message: 'User authentication required' 
      });
    }
    
    const created = await moduleService.createBulk(projectId, modules, createdBy);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    console.error('Error bulk creating modules:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.getAll = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'User authentication required' 
      });
    }
    
    // Extract query params: { type: 'personal' | 'assigned', projectId?: string }
    const queryParams = req.query;
    
    const modules = await moduleService.getAll(userId, queryParams);
    res.json({ success: true, data: modules });
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.getById = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'User authentication required' 
      });
    }
    
    const module = await moduleService.getById(req.params.id, userId);
    
    if (!module) {
      return res.status(404).json({ 
        success: false, 
        message: 'Module not found' 
      });
    }
    
    res.json({ success: true, data: module });
  } catch (error) {
    console.error('Error fetching module:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.update = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'User authentication required' 
      });
    }
    
    const module = await moduleService.update(req.params.id, req.body, userId);
    
    if (!module) {
      return res.status(404).json({ 
        success: false, 
        message: 'Module not found or unauthorized' 
      });
    }
    
    res.json({ success: true, data: module });
  } catch (error) {
    console.error('Error updating module:', error);
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

exports.remove = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'User authentication required' 
      });
    }
    
    const deleted = await moduleService.remove(req.params.id, userId);
    
    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Module not found or unauthorized' 
      });
    }
    
    res.json({ 
      success: true, 
      message: 'Module deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting module:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};