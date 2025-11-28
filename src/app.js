const express = require('express');
const cors = require('cors');

// Routes
const authRoutes = require('./modules/auth/auth.route');
const projectRoutes = require('./modules/projectManagement/project.route');
const moduleRoutes = require('./modules/moduleManagement/module.route');
const testcaseRoutes = require('./modules/testcaseManagement/testcase.route');
const defectRoutes = require('./modules/defectManagement/defect.route');
const superadminRoutes = require('./modules/superadmin/superadmin.route');
const adminRoutes = require ('./modules/admin/admin.route');
const courseRoutes = require('./modules/courseManagement/course.route');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/testcases', testcaseRoutes);
app.use('/api/defects', defectRoutes);
app.use('/api/superadmin', superadminRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/courses', courseRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

module.exports = app;
