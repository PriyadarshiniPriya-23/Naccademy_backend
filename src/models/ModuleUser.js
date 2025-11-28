const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ModuleUser = sequelize.define(
  'ModuleUser',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    module_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'modules',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    user_id: {
      type: DataTypes.UUID, // FIXED
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    assigned_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'module_users',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['module_id', 'user_id'],
      },
    ],
  }
);

module.exports = ModuleUser;
