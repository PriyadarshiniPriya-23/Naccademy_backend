const { Course, CourseEnrollment, User, sequelize } = require('../../models');

/**
 * Get all courses with filters
 */
async function getAllCourses({ limit = 50, offset = 0, domain, batchType, learningMode, packageType, search, status }) {
  const where = {};

  if (domain) where.domain = domain;
  if (batchType) where.batch_type = batchType;
  if (learningMode) where.learning_mode = learningMode;
  if (packageType) where.package = packageType;
  if (status) where.status = status;

  if (search) {
    where[sequelize.Sequelize.Op.or] = [
      { title: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
      { description: { [sequelize.Sequelize.Op.iLike]: `%${search}%` } },
    ];
  }

  const { count, rows: courses } = await Course.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name', 'email'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'name', 'email'],
      },
    ],
    limit,
    offset,
    order: [['created_at', 'DESC']],
  });

  return {
    courses,
    total: count,
    limit,
    offset,
  };
}

/**
 * Get course by ID
 */
async function getCourseById(id) {
  const course = await Course.findByPk(id, {
    include: [
      {
        model: User,
        as: 'instructor',
        attributes: ['id', 'name', 'email'],
      },
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'name', 'email'],
      },
      {
        model: CourseEnrollment,
        as: 'enrollments',
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email'],
          },
        ],
      },
    ],
  });

  if (!course) return null;
  return course.toJSON();
}

/**
 * Create course
 */
async function createCourse(data, createdBy) {
  const {
    title,
    description,
    domain,
    batchType,
    learningMode,
    packageType,
    price,
    duration,
    instructorId,
    thumbnailUrl,
  } = data;

  if (!title) throw new Error('Title is required');

  const course = await Course.create({
    title,
    description: description || null,
    domain: domain || null,
    batch_type: batchType || null,
    learning_mode: learningMode || null,
    package: packageType || null,
    price: price || null,
    duration: duration || null,
    instructor_id: instructorId || null,
    thumbnail_url: thumbnailUrl || null,
    created_by: createdBy,
    status: 'ACTIVE',
  });

  return course.toJSON();
}

/**
 * Update course
 */
async function updateCourse(id, data) {
  const course = await Course.findByPk(id);
  if (!course) return null;

  const allowedFields = {
    title: 'title',
    description: 'description',
    domain: 'domain',
    batchType: 'batch_type',
    learningMode: 'learning_mode',
    packageType: 'package',
    price: 'price',
    duration: 'duration',
    instructorId: 'instructor_id',
    thumbnailUrl: 'thumbnail_url',
    status: 'status',
    rating: 'rating',
    totalReviews: 'total_reviews',
  };

  const updates = {};
  for (const [key, value] of Object.entries(data)) {
    if (allowedFields[key] && value !== undefined) {
      updates[allowedFields[key]] = value;
    }
  }

  if (Object.keys(updates).length === 0) {
    return course.toJSON();
  }

  updates.updated_at = new Date();
  await course.update(updates);
  return course.toJSON();
}

/**
 * Delete course
 */
async function deleteCourse(id) {
  const course = await Course.findByPk(id);
  if (!course) return false;

  await course.destroy();
  return true;
}

/**
 * Get course statistics
 */
async function getCourseStats() {
  const [stats] = await sequelize.query(`
    SELECT 
      COUNT(*) as total_courses,
      COUNT(CASE WHEN status = 'ACTIVE' THEN 1 END) as active_courses,
      COUNT(DISTINCT domain) as total_domains,
      SUM(total_reviews) as total_reviews,
      AVG(rating) as average_rating
    FROM courses
  `);

  const [enrollmentStats] = await sequelize.query(`
    SELECT 
      COUNT(*) as total_enrollments,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_enrollments,
      COUNT(CASE WHEN status = 'enrolled' THEN 1 END) as active_enrollments
    FROM course_enrollments
  `);

  return {
    courses: stats[0],
    enrollments: enrollmentStats[0],
  };
}

/**
 * Get enrollments for a course
 */
async function getCourseEnrollments(courseId) {
  const enrollments = await CourseEnrollment.findAll({
    where: { course_id: courseId },
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email'],
      },
    ],
    order: [['enrolled_at', 'DESC']],
  });

  return enrollments;
}

/**
 * Enroll user in course
 */
async function enrollUser(courseId, userId) {
  const course = await Course.findByPk(courseId);
  if (!course) throw new Error('Course not found');

  const existing = await CourseEnrollment.findOne({
    where: { course_id: courseId, user_id: userId },
  });

  if (existing) throw new Error('User already enrolled in this course');

  const enrollment = await CourseEnrollment.create({
    course_id: courseId,
    user_id: userId,
    status: 'enrolled',
  });

  return enrollment.toJSON();
}

/**
 * Update enrollment status
 */
async function updateEnrollment(enrollmentId, data) {
  const enrollment = await CourseEnrollment.findByPk(enrollmentId);
  if (!enrollment) return null;

  const updates = {};
  if (data.status) updates.status = data.status;
  if (data.progress !== undefined) updates.progress = data.progress;
  if (data.completedAt) updates.completed_at = data.completedAt;

  await enrollment.update(updates);
  return enrollment.toJSON();
}

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseStats,
  getCourseEnrollments,
  enrollUser,
  updateEnrollment,
};
