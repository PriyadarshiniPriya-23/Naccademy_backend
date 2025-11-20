// src/models/Testcase.js
module.exports = (sequelize, DataTypes) => {
  const Testcase = sequelize.define(
    'Testcase',
    {
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      module_id: { type: DataTypes.UUID, allowNull: false },
      title: { type: DataTypes.TEXT, allowNull: false },
      preconditions: DataTypes.TEXT,
      priority: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'MEDIUM' },
      status: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'DRAFT' },
      automation_status: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'MANUAL' },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },

      test_case_id: { type: DataTypes.STRING(50), unique: true },
      requirement_id: DataTypes.STRING(100),
      test_scenario: DataTypes.TEXT,
      pre_requisites: DataTypes.TEXT,
      test_steps: DataTypes.JSONB,
      expected_result: DataTypes.TEXT,
      actual_result: DataTypes.TEXT,
      test_type: DataTypes.STRING(50),
      creation_date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
      execution_date: DataTypes.DATEONLY,
      build_version: DataTypes.STRING(100),
      test_data: DataTypes.TEXT,
      comments: DataTypes.TEXT,
      project_id: DataTypes.UUID,
    },
    {
      tableName: 'testcases',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  Testcase.associate = (models) => {
    Testcase.belongsTo(models.Module, { foreignKey: 'module_id', as: 'module' });
    Testcase.belongsTo(models.Project, { foreignKey: 'project_id', as: 'project' });
    Testcase.hasMany(models.TestcaseStep, { foreignKey: 'testcase_id', as: 'steps' });
    Testcase.hasMany(models.TestExecution, { foreignKey: 'testcase_id', as: 'executions' });
  };

  return Testcase;
};
