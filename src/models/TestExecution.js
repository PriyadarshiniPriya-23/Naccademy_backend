// src/models/TestExecution.js
module.exports = (sequelize, DataTypes) => {
  const TestExecution = sequelize.define(
    'TestExecution',
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      test_run_id: { type: DataTypes.UUID, allowNull: false },
      testcase_id: { type: DataTypes.UUID, allowNull: false },
      executed_by: DataTypes.UUID,
      status: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'NOT_EXECUTED' },
      actual_result: DataTypes.TEXT,
      executed_at: DataTypes.DATE,
    },
    {
      tableName: 'test_executions',
      timestamps: false,
    }
  );

  TestExecution.associate = (models) => {
    TestExecution.belongsTo(models.TestRun, { foreignKey: 'test_run_id', as: 'testRun' });
    TestExecution.belongsTo(models.Testcase, { foreignKey: 'testcase_id', as: 'testcase' });
    TestExecution.belongsTo(models.User, { foreignKey: 'executed_by', as: 'executedBy' });
  };

  return TestExecution;
};
