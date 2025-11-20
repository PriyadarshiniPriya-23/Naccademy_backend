// src/models/index.js
const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.User = require('./User')(sequelize, Sequelize.DataTypes);
db.Project = require('./Project')(sequelize, Sequelize.DataTypes);
db.Module = require('./Module')(sequelize, Sequelize.DataTypes);
db.Testcase = require('./Testcase')(sequelize, Sequelize.DataTypes);
db.TestcaseStep = require('./TestcaseStep')(sequelize, Sequelize.DataTypes);
db.TestRun = require('./TestRun')(sequelize, Sequelize.DataTypes);
db.TestExecution = require('./TestExecution')(sequelize, Sequelize.DataTypes);

// run associations
Object.values(db).forEach((model) => {
  if (model && typeof model.associate === 'function') {
    model.associate(db);
  }
});

module.exports = db;
