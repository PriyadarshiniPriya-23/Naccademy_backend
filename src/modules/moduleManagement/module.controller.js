const moduleService = require('./module.service');

exports.create = async (req, res) => {
  try {
    const module = await moduleService.create(req.body);
    res.status(201).json({ success: true, data: module });
  } catch (error) {
    console.error('Error creating module:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.createBulk = async (req, res) => {
  try {
    const { projectId, modules } = req.body;
    if (!projectId || !modules) {
      return res.status(400).json({ success: false, message: 'projectId and modules are required' });
    }
    const created = await moduleService.createBulk(projectId, modules);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    console.error('Error bulk creating modules:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const { projectId } = req.query;
    if (!projectId) {
      return res.status(400).json({ success: false, message: 'projectId is required' });
    }
    const modules = await moduleService.getAll(projectId);
    res.json({ success: true, data: modules });
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const module = await moduleService.getById(req.params.id);
    if (!module) {
      return res.status(404).json({ success: false, message: 'Module not found' });
    }
    res.json({ success: true, data: module });
  } catch (error) {
    console.error('Error fetching module:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const module = await moduleService.update(req.params.id, req.body);
    if (!module) {
      return res.status(404).json({ success: false, message: 'Module not found' });
    }
    res.json({ success: true, data: module });
  } catch (error) {
    console.error('Error updating module:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const deleted = await moduleService.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Module not found' });
    }
    res.json({ success: true, message: 'Module deleted successfully' });
  } catch (error) {
    console.error('Error deleting module:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};