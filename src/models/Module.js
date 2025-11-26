const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Module = sequelize.define(
  'Module',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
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
    // ✅ NEW FIELD: Module type (PERSONAL or ASSIGNED)
    module_type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'PERSONAL',
      validate: {
        isIn: [['PERSONAL', 'ASSIGNED']]
      },
      comment: 'Type of module: PERSONAL (user created) or ASSIGNED (admin assigned)'
    },
    // ✅ NEW FIELD: Assigned to user (for ASSIGNED modules)
    assigned_to: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      comment: 'User ID if module is assigned (only for ASSIGNED type)'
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
    tableName: 'modules',
    timestamps: false,
  }
);

module.exports = Module;