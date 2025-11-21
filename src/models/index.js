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

// User associations
db.User.hasMany(db.Project, {
  foreignKey: 'created_by',
  as: 'projects',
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

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
