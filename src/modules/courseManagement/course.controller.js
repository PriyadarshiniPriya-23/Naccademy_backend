const courseService = require('./course.service');

exports.getAllCourses = async (req, res) => {
  try {
    const { limit, offset, domain, batchType, learningMode, packageType, search, status } = req.query;
    const result = await courseService.getAllCourses({
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      domain,
      batchType,
      learningMode,
      packageType,
      search,
      status,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const course = await courseService.createCourse(req.body, req.user?.id);
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const deleted = await courseService.deleteCourse(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCourseStats = async (req, res) => {
  try {
    const stats = await courseService.getCourseStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching course stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCourseEnrollments = async (req, res) => {
  try {
    const enrollments = await courseService.getCourseEnrollments(req.params.id);
    res.json({ success: true, data: enrollments });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.enrollUser = async (req, res) => {
  try {
    const { courseId, userId } = req.body;
    const enrollment = await courseService.enrollUser(courseId, userId || req.user?.id);
    res.status(201).json({ success: true, data: enrollment });
  } catch (error) {
    console.error('Error enrolling user:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateEnrollment = async (req, res) => {
  try {
    const enrollment = await courseService.updateEnrollment(req.params.id, req.body);
    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }
    res.json({ success: true, data: enrollment });
  } catch (error) {
    console.error('Error updating enrollment:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};
