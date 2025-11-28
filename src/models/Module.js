const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Module = sequelize.define(
  'Module',
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4, // FIXED
    },
    project_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    display_order: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    custom_fields: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
    module_type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'PERSONAL',
    },
    assigned_to: {
      type: DataTypes.UUID, // FIXED
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    created_by: {
      type: DataTypes.UUID, // FIXED
      allowNull: true,
    },
  },
  {
    tableName: 'modules',
    timestamps: false,
  }
);

module.exports = Module;
