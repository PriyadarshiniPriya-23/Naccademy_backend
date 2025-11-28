"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {

    // ================================
    // Step 1: Create project_users table
    // ================================
    await queryInterface.createTable("project_users", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      project_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "projects",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      user_id: {
        type: Sequelize.UUID,   // FIXED (your DB uses UUID for users)
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      assigned_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    // unique(project_id, user_id)
    await queryInterface.addConstraint("project_users", {
      fields: ["project_id", "user_id"],
      type: "unique",
      name: "unique_project_user",
    });

    // ================================
    // Step 2: Create module_users table
    // ================================
    await queryInterface.createTable("module_users", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      module_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "modules",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      user_id: {
        type: Sequelize.UUID,   // FIXED (users.id is UUID)
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      assigned_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    // unique(module_id, user_id)
    await queryInterface.addConstraint("module_users", {
      fields: ["module_id", "user_id"],
      type: "unique",
      name: "unique_module_user",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("project_users");
    await queryInterface.dropTable("module_users");
  },
};
