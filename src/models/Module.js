// src/models/Module.js
module.exports = (sequelize, DataTypes) => {
  const Module = sequelize.define(
    'Module',
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      project_id: { type: DataTypes.UUID, allowNull: false },
      name: { type: DataTypes.TEXT, allowNull: false },
      description: DataTypes.TEXT,
      display_order: DataTypes.INTEGER,
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      custom_fields: DataTypes.JSONB,
    },
    {
      tableName: 'modules',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  Module.associate = (models) => {
    Module.belongsTo(models.Project, { foreignKey: 'project_id', as: 'project' });
    Module.hasMany(models.Testcase, { foreignKey: 'module_id', as: 'testcases' });
  };

  return Module;
};
