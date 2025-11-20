// src/models/Project.js
module.exports = (sequelize, DataTypes) => {
  const Project = sequelize.define(
    'Project',
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      project_code: { type: DataTypes.TEXT, allowNull: false, unique: true },
      name: { type: DataTypes.TEXT, allowNull: false },
      app_url_or_name: DataTypes.TEXT,
      domain: DataTypes.TEXT,
      subdomain: DataTypes.TEXT,
      status: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'TODO' },
      created_by: DataTypes.UUID,
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      description: DataTypes.TEXT,
    },
    {
      tableName: 'projects',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  Project.associate = (models) => {
    Project.belongsTo(models.User, { foreignKey: 'created_by', as: 'creator' });
    Project.hasMany(models.Module, { foreignKey: 'project_id', as: 'modules' });
    Project.hasMany(models.TestRun, { foreignKey: 'project_id', as: 'testRuns' });
    Project.hasMany(models.Testcase, { foreignKey: 'project_id', as: 'testcases' });
  };

  return Project;
};
