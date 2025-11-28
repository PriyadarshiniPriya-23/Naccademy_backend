// src/models/index.js
const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const db = {};

// Import models
db.User = require('./User');
db.Project = require('./Project');
db.Module = require('./Module');
db.Testcase = require('./Testcase');
db.Defect = require('./Defect');
db.TestRun = require('./TestRun');
db.TestExecution = require('./TestExecution');

// RBAC Models
db.Role = require('./Role');
db.Permission = require('./Permission');
db.AuditLog = require('./AuditLog');

// ===== NEW: Admin Panel Junction Tables =====
db.ProjectUser = require('./ProjectUser');
db.ModuleUser = require('./ModuleUser');
// Course Models
db.Course = require('./Course');
db.CourseEnrollment = require('./CourseEnrollment');

// User associations
db.User.hasMany(db.Project, {
  foreignKey: 'created_by',
  as: 'projects',
});

db.User.hasMany(db.Module, {
  foreignKey: 'created_by',
  as: 'modules',
});

db.User.hasMany(db.Testcase, {
  foreignKey: 'created_by',
  as: 'testcases',
});

db.User.hasMany(db.Course, {
  foreignKey: 'created_by',
  as: 'createdCourses',
});

db.User.hasMany(db.Course, {
  foreignKey: 'instructor_id',
  as: 'instructedCourses',
});

db.User.belongsToMany(db.Course, {
  through: db.CourseEnrollment,
  foreignKey: 'user_id',
  otherKey: 'course_id',
  as: 'enrolledCourses',
});

// Project associations
db.Project.belongsTo(db.User, {
  foreignKey: 'created_by',
  as: 'creator',
});

db.Project.hasMany(db.Module, {
  foreignKey: 'project_id',
  as: 'modules',
});

db.Project.hasMany(db.Testcase, {
  foreignKey: 'project_id',
  as: 'testcases',
});

db.Project.hasMany(db.Defect, {
  foreignKey: 'project_id',
  as: 'defects',
});

db.Project.hasMany(db.TestRun, {
  foreignKey: 'project_id',
  as: 'testRuns',
});

// Module associations
db.Module.belongsTo(db.Project, {
  foreignKey: 'project_id',
  as: 'project',
});

db.Module.belongsTo(db.User, {
  foreignKey: 'created_by',
  as: 'creator',
});

db.Module.hasMany(db.Testcase, {
  foreignKey: 'module_id',
  as: 'testcases',
});

db.Module.hasMany(db.Defect, {
  foreignKey: 'module_id',
  as: 'defects',
});

// Testcase associations
db.Testcase.belongsTo(db.Module, {
  foreignKey: 'module_id',
  as: 'module',
});

db.Testcase.belongsTo(db.Project, {
  foreignKey: 'project_id',
  as: 'project',
});

db.Testcase.belongsTo(db.User, {
  foreignKey: 'created_by',
  as: 'creator',
});

db.Testcase.hasMany(db.Defect, {
  foreignKey: 'testcase_id',
  as: 'defects',
});

db.Testcase.hasMany(db.TestExecution, {
  foreignKey: 'testcase_id',
  as: 'executions',
});

// Defect associations
db.Defect.belongsTo(db.Project, {
  foreignKey: 'project_id',
  as: 'project',
});

db.Defect.belongsTo(db.Module, {
  foreignKey: 'module_id',
  as: 'module',
});

db.Defect.belongsTo(db.Testcase, {
  foreignKey: 'testcase_id',
  as: 'testcase',
});

db.Defect.belongsTo(db.User, {
  foreignKey: 'reported_by',
  as: 'reporter',
});

db.Defect.belongsTo(db.User, {
  foreignKey: 'assigned_to',
  as: 'assignee',
});

// TestRun associations
db.TestRun.belongsTo(db.Project, {
  foreignKey: 'project_id',
  as: 'project',
});

db.TestRun.belongsTo(db.User, {
  foreignKey: 'triggered_by',
  as: 'triggeredBy',
});

db.TestRun.hasMany(db.TestExecution, {
  foreignKey: 'test_run_id',
  as: 'executions',
});

// TestExecution associations
db.TestExecution.belongsTo(db.TestRun, {
  foreignKey: 'test_run_id',
  as: 'testRun',
});

db.TestExecution.belongsTo(db.Testcase, {
  foreignKey: 'testcase_id',
  as: 'testcase',
});

db.TestExecution.belongsTo(db.User, {
  foreignKey: 'executed_by',
  as: 'executor',
});

// RBAC Associations
db.Role.belongsToMany(db.Permission, {
  through: 'role_permissions',
  foreignKey: 'role_id',
  otherKey: 'permission_id',
  as: 'permissions',
  timestamps: false,
});

db.Permission.belongsToMany(db.Role, {
  through: 'role_permissions',
  foreignKey: 'permission_id',
  otherKey: 'role_id',
  as: 'roles',
  timestamps: false,
});

db.User.belongsToMany(db.Role, {
  through: 'user_roles',
  foreignKey: 'user_id',
  otherKey: 'role_id',
  as: 'roles',
  timestamps: false,
});

db.Role.belongsToMany(db.User, {
  through: 'user_roles',
  foreignKey: 'role_id',
  otherKey: 'user_id',
  as: 'users',
  timestamps: false,
});

db.AuditLog.belongsTo(db.User, {
  foreignKey: 'user_id',
  as: 'user',
});

db.User.hasMany(db.AuditLog, {
  foreignKey: 'user_id',
  as: 'auditLogs',
});

// ===== NEW: Admin Panel Associations =====

// User <-> Project (many-to-many through ProjectUser)
db.User.belongsToMany(db.Project, {
  through: db.ProjectUser,
  foreignKey: 'user_id',
  otherKey: 'project_id',
  as: 'assignedProjects',
});

db.Project.belongsToMany(db.User, {
  through: db.ProjectUser,
  foreignKey: 'project_id',
  otherKey: 'user_id',
  as: 'users',
});

// User <-> Module (many-to-many through ModuleUser)
db.User.belongsToMany(db.Module, {
  through: db.ModuleUser,
  foreignKey: 'user_id',
  otherKey: 'module_id',
  as: 'assignedModules',
});

db.Module.belongsToMany(db.User, {
  through: db.ModuleUser,
  foreignKey: 'module_id',
  otherKey: 'user_id',
  as: 'users',
});


// Course associations
db.Course.belongsTo(db.User, {
  foreignKey: 'created_by',
  as: 'creator',
});

db.Course.belongsTo(db.User, {
  foreignKey: 'instructor_id',
  as: 'instructor',
});

db.Course.belongsToMany(db.User, {
  through: db.CourseEnrollment,
  foreignKey: 'course_id',
  otherKey: 'user_id',
  as: 'enrolledUsers',
  timestamps: false,
});

db.Course.hasMany(db.CourseEnrollment, {
  foreignKey: 'course_id',
  as: 'enrollments',
});

// CourseEnrollment associations
db.CourseEnrollment.belongsTo(db.User, {
  foreignKey: 'user_id',
  as: 'user',
});

db.CourseEnrollment.belongsTo(db.Course, {
  foreignKey: 'course_id',
  as: 'course',
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;