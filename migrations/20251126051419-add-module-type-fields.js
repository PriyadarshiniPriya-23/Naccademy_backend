'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {

    // 1. Create ENUM type if not exists
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_modules_module_type') THEN
          CREATE TYPE "enum_modules_module_type" AS ENUM ('PERSONAL', 'ASSIGNED');
        END IF;
      END;
      $$;
    `);

    // 2. Convert column to ENUM
    await queryInterface.sequelize.query(`
      ALTER TABLE "modules"
      ALTER COLUMN "module_type" DROP DEFAULT;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE "modules"
      ALTER COLUMN "module_type"
      TYPE "enum_modules_module_type"
      USING "module_type"::text::"enum_modules_module_type";
    `);

    // 3. Set NOT NULL + default after conversion
    await queryInterface.sequelize.query(`
      ALTER TABLE "modules"
      ALTER COLUMN "module_type" SET NOT NULL;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE "modules"
      ALTER COLUMN "module_type" SET DEFAULT 'PERSONAL';
    `);

    // 4. Add assigned_to column
    await queryInterface.addColumn('modules', 'assigned_to', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    // 5. Indexes
    await queryInterface.addIndex('modules', ['module_type']);
    await queryInterface.addIndex('modules', ['assigned_to']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('modules', ['module_type']);
    await queryInterface.removeIndex('modules', ['assigned_to']);

    await queryInterface.removeColumn('modules', 'assigned_to');

    // Drop ENUM column
    await queryInterface.removeColumn('modules', 'module_type');

    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "enum_modules_module_type";
    `);
  }
};
