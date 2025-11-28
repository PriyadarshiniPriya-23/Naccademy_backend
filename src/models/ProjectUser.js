const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const ProjectUser = sequelize.define(
  "ProjectUser",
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
        model: "projects",
        key: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    user_id: {
      type: DataTypes.UUID, // FIXED
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    assigned_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "project_users",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["project_id", "user_id"],
      },
    ],
  }
);

module.exports = ProjectUser;
