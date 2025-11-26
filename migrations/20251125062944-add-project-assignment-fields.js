'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {

    console.log('🔄 Converting role column to TEXT first...');
    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role DROP DEFAULT;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role TYPE TEXT;
    `);

    console.log('📝 Mapping old roles to new roles...');
    await queryInterface.sequelize.query(`
      UPDATE users 
      SET role = CASE 
        WHEN role = 'ADMIN' THEN 'ADMIN'
        WHEN role = 'TESTER' THEN 'ENROLLED'
        WHEN role = 'VIEWER' THEN 'NON_ENROLLED'
        WHEN role = 'ENROLLED' THEN 'ENROLLED'
        WHEN role = 'NON_ENROLLED' THEN 'NON_ENROLLED'
        ELSE 'NON_ENROLLED'
      END;
    `);

    console.log('🗑 Dropping old enum type...');
    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "enum_users_role" CASCADE;
    `);

    console.log('🔧 Creating new enum with ADMIN, ENROLLED, NON_ENROLLED...');
    await queryInterface.sequelize.query(`
      CREATE TYPE "enum_users_role" 
      AS ENUM ('ADMIN', 'ENROLLED', 'NON_ENROLLED');
    `);

    console.log('🔄 Applying new enum type to role column...');
    await queryInterface.sequelize.query(`
      ALTER TABLE users 
      ALTER COLUMN role TYPE "enum_users_role"
      USING role::text::"enum_users_role";
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE users 
      ALTER COLUMN role SET DEFAULT 'NON_ENROLLED';
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role SET NOT NULL;
    `);

    console.log('🔄 Converting project_type column to TEXT temporarily...');
    await queryInterface.sequelize.query(`
      ALTER TABLE projects ALTER COLUMN project_type DROP DEFAULT;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE projects ALTER COLUMN project_type TYPE TEXT;
    `);

    console.log('🧹 Fixing invalid project_type values...');
    await queryInterface.sequelize.query(`
      UPDATE projects 
      SET project_type = 'PERSONAL'
      WHERE project_type IS NULL OR project_type = '';
    `);

    console.log('🔧 Creating new enum for project_type...');
    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "enum_projects_project_type" CASCADE;
    `);

    await queryInterface.sequelize.query(`
      CREATE TYPE "enum_projects_project_type" 
      AS ENUM ('PERSONAL', 'ASSIGNED');
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE projects 
      ALTER COLUMN project_type TYPE "enum_projects_project_type"
      USING project_type::text::"enum_projects_project_type";
    `);

    console.log('✅ Migration completed successfully!');
  },

  down: async (queryInterface, Sequelize) => {

    console.log('🔄 Reverting migration...');

    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role DROP DEFAULT;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE users ALTER COLUMN role TYPE TEXT;
    `);

    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "enum_users_role" CASCADE;
    `);

    await queryInterface.sequelize.query(`
      CREATE TYPE "enum_users_role" 
      AS ENUM ('ADMIN', 'TESTER', 'VIEWER');
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE users 
      ALTER COLUMN role TYPE "enum_users_role"
      USING role::text::"enum_users_role";
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE users 
      ALTER COLUMN role SET DEFAULT 'TESTER';
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE projects ALTER COLUMN project_type TYPE TEXT;
    `);

    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "enum_projects_project_type" CASCADE;
    `);

    await queryInterface.sequelize.query(`
      CREATE TYPE "enum_projects_project_type" AS ENUM ('PERSONAL', 'ASSIGNED');
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE projects 
      ALTER COLUMN project_type TYPE "enum_projects_project_type"
      USING project_type::text::"enum_projects_project_type";
    `);

    console.log('⬅️ Migration reverted.');
  }
};
