// src/models/TestRun.js
module.exports = (sequelize, DataTypes) => {
  const TestRun = sequelize.define(
    'TestRun',
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      project_id: { type: DataTypes.UUID, allowNull: false },
      name: { type: DataTypes.TEXT, allowNull: false },
      triggered_by: DataTypes.UUID,
      started_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      finished_at: DataTypes.DATE,
    },
    {
      tableName: 'test_runs',
      timestamps: false,
    }
  );

  TestRun.associate = (models) => {
    TestRun.belongsTo(models.Project, { foreignKey: 'project_id', as: 'project' });
    TestRun.belongsTo(models.User, { foreignKey: 'triggered_by', as: 'triggeredBy' });
    TestRun.hasMany(models.TestExecution, { foreignKey: 'test_run_id', as: 'executions' });
  };

  return TestRun;
};
