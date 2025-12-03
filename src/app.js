const express = require('express');
const cors = require('cors');

// Routes
const authRoutes = require('./modules/auth/auth.route');
const projectRoutes = require('./modules/projectManagement/project.route');
const moduleRoutes = require('./modules/moduleManagement/module.route');
const testcaseRoutes = require('./modules/testcaseManagement/testcase.route');
const defectProjectRoutes = require('./modules/defectManagement/defect-project.route');
const superadminRoutes = require('./modules/superadmin/superadmin.route');
const adminRoutes = require ('./modules/admin/admin.route');
const courseRoutes = require('./modules/courseManagement/course.route');

const app = express();

// Middleware - CORS (explicit configuration for frontend)
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3001'], // React dev server origin(s)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true,
}));

// Middleware - Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware - Request logger (helps with debugging)
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('Request body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/testcases', testcaseRoutes);
app.use('/api/defectmanagement/projects', defectProjectRoutes);
app.use('/api/superadmin', superadminRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/courses', courseRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler (middleware with 4 params catches all errors)
app.use((err, req, res, next) => {
  console.error('🔴 Unhandled Error:', {
    message: err.message,
    code: err.code,
    statusCode: err.statusCode,
    stack: err.stack
  });
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

module.exports = app;
