const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Defect = sequelize.define(
  'Defect',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    defect_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    project_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    module_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    testcase_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    severity: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'S3',
    },
    priority: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'P2',
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'Open',
    },
    reported_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    assigned_to: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    platform_type: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    os: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    browser_info: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
    environment: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    application_url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    steps_to_reproduce: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    actual_result: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    expected_result: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    defect_video_url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    screenshots: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    build_version: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    additional_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    root_cause: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    resolution_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reported_date: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW,
    },
    resolved_date: {
      type: DataTypes.DATEONLY,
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
  },
  {
    tableName: 'defects',
    timestamps: false,
  }
);

module.exports = Defect;
