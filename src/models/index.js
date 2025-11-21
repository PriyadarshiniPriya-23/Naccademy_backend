// src/models/index.js
const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const db = {};

// Import models (they're already defined, don't call them as functions)
db.User = require('./User');
db.Project = require('./Project');
db.Module = require('./Module');
db.Testcase = require('./Testcase');

// Define associations
db.User.hasMany(db.Project, {
  foreignKey: 'created_by',
  as: 'projects',
});

db.Project.belongsTo(db.User, {
  foreignKey: 'created_by',
  as: 'creator',
});

db.Project.hasMany(db.Module, {
  foreignKey: 'project_id',
  as: 'modules',
});

db.Module.belongsTo(db.Project, {
  foreignKey: 'project_id',
  as: 'project',
});

db.Module.hasMany(db.Testcase, {
  foreignKey: 'module_id',
  as: 'testcases',
});

db.Module.belongsTo(db.User, {
  foreignKey: 'created_by',
  as: 'creator',
});


db.Testcase.belongsTo(db.Module, {
  foreignKey: 'module_id',
  as: 'module',
});

db.Project.hasMany(db.Testcase, {
  foreignKey: 'project_id',
  as: 'testcases',
});

db.Testcase.belongsTo(db.Project, {
  foreignKey: 'project_id',
  as: 'project',
});
db.Testcase.belongsTo(db.User, {
  foreignKey: 'created_by',
  as: 'creator',
});

db.User.hasMany(db.Testcase, {
  foreignKey: 'created_by',
  as: 'testcases',
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
