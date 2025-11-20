// src/models/TestcaseStep.js
module.exports = (sequelize, DataTypes) => {
  const TestcaseStep = sequelize.define(
    'TestcaseStep',
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      testcase_id: { type: DataTypes.UUID, allowNull: false },
      step_no: { type: DataTypes.INTEGER, allowNull: false },
      action: { type: DataTypes.TEXT, allowNull: false },
      expected_result: { type: DataTypes.TEXT, allowNull: false },
    },
    {
      tableName: 'testcase_steps',
      timestamps: false,
    }
  );

  TestcaseStep.associate = (models) => {
    TestcaseStep.belongsTo(models.Testcase, { foreignKey: 'testcase_id', as: 'testcase' });
  };

  return TestcaseStep;
};
