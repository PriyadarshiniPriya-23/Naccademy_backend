// src/models/Testcase.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Testcase = sequelize.define(
  'Testcase',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    module_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    preconditions: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    priority: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'MEDIUM',
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'DRAFT',
    },
    automation_status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'MANUAL',
    },
    test_case_id: {
      type: DataTypes.STRING(50),
      allowNull: true,
      unique: true,
    },
    requirement_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    test_scenario: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    pre_requisites: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    test_steps: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    expected_result: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    actual_result: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    test_type: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    creation_date: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW,
    },
    execution_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    build_version: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    test_data: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    comments: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    project_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

  },
  {
    tableName: 'testcases',
    timestamps: false,
  }
);

module.exports = Testcase;
