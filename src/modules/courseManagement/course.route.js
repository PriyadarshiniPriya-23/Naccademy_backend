const express = require('express');
const router = express.Router();
const courseController = require('./course.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

// Public routes
router.get('/', courseController.getAllCourses);
router.get('/stats', courseController.getCourseStats);
router.get('/:id', courseController.getCourseById);

// Protected routes (require authentication)
router.post('/', authenticateToken, courseController.createCourse);
router.put('/:id', authenticateToken, courseController.updateCourse);
router.delete('/:id', authenticateToken, courseController.deleteCourse);

// Enrollment routes
router.get('/:id/enrollments', authenticateToken, courseController.getCourseEnrollments);
router.post('/enroll', authenticateToken, courseController.enrollUser);
router.put('/enrollments/:id', authenticateToken, courseController.updateEnrollment);

module.exports = router;
