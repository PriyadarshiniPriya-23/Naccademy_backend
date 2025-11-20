// src/models/TestRun.js
module.exports = (sequelize, DataTypes) => {
  const TestRun = sequelize.define(
    'TestRun',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true, // test_runs_id_seq
      },
      project_id: {
        type: DataTypes.INTEGER, // FK -> projects.id
        allowNull: false,
      },
      name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      triggered_by: {
        type: DataTypes.INTEGER, // FK -> users.id
        allowNull: true,
      },
      started_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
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
