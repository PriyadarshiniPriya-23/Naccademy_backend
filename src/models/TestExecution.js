const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TestExecution = sequelize.define(
  'TestExecution',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    test_run_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    testcase_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    executed_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'NOT_EXECUTED',
    },
    actual_result: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    executed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'test_executions',
    timestamps: false,
  }
);

module.exports = TestExecution;
