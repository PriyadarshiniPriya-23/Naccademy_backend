// src/models/Project.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Project = sequelize.define(
  'Project',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    project_code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    app_url_or_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    domain: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    subdomain: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'TODO',
    },
    description: {
      type: DataTypes.TEXT,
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
    project_type: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'PERSONAL',
    },
is_assigned: {
  type: DataTypes.BOOLEAN,
  defaultValue: false
},
assigned_to: {
  type: DataTypes.INTEGER,
  allowNull: true
},
created_by: {
  type: DataTypes.INTEGER,
  allowNull: true
}

  },
  {
    tableName: 'projects',
    timestamps: false,
  }
);

module.exports = Project;