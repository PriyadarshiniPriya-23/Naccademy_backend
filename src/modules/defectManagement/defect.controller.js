const defectService = require('./defect.service');

exports.createDefect = async (req, res) => {
  try {
    const defect = await defectService.create(req.body);
    res.status(201).json({ success: true, data: defect });
  } catch (error) {
    console.error('Error creating defect:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.getAllDefects = async (req, res) => {
  try {
    const { projectId, moduleId, status, severity, priority, assignedTo } = req.query;
    const defects = await defectService.getAll({
      projectId,
      moduleId,
      status,
      severity,
      priority,
      assignedTo,
    });
    res.json({ success: true, data: defects });
  } catch (error) {
    console.error('Error fetching defects:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDefectById = async (req, res) => {
  try {
    const defect = await defectService.getById(req.params.id);
    if (!defect) {
      return res.status(404).json({ success: false, message: 'Defect not found' });
    }
    res.json({ success: true, data: defect });
  } catch (error) {
    console.error('Error fetching defect:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateDefect = async (req, res) => {
  try {
    const defect = await defectService.update(req.params.id, req.body);
    if (!defect) {
      return res.status(404).json({ success: false, message: 'Defect not found' });
    }
    res.json({ success: true, data: defect });
  } catch (error) {
    console.error('Error updating defect:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteDefect = async (req, res) => {
  try {
    const deleted = await defectService.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Defect not found' });
    }
    res.json({ success: true, message: 'Defect deleted successfully' });
  } catch (error) {
    console.error('Error deleting defect:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDefectStats = async (req, res) => {
  try {
    const { projectId } = req.query;
    const stats = await defectService.getStats(projectId);
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching defect stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.bulkCreateDefects = async (req, res) => {
  try {
    const { defects } = req.body;
    if (!Array.isArray(defects)) {
      return res.status(400).json({ success: false, message: 'defects array is required' });
    }
    const results = await defectService.bulkCreate(defects);
    res.status(201).json({ success: true, data: results });
  } catch (error) {
    console.error('Error bulk creating defects:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};
