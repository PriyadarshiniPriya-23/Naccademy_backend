'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();
    
    try {
      console.log('🔧 Fixing NULL created_by values...');

      // Get first user
      const [users] = await queryInterface.sequelize.query(
        'SELECT id FROM users ORDER BY created_at LIMIT 1;',
        { transaction }
      );

      if (users.length === 0) {
        throw new Error('No users found. Create at least one user first.');
      }

      const defaultUserId = users[0].id;
      console.log(`Using user ID: ${defaultUserId}`);

      // Fix NULL values
      await queryInterface.sequelize.query(
        `UPDATE testcases SET created_by = :userId WHERE created_by IS NULL;`,
        { replacements: { userId: defaultUserId }, transaction }
      );

      await queryInterface.sequelize.query(
        `UPDATE modules SET created_by = :userId WHERE created_by IS NULL;`,
        { replacements: { userId: defaultUserId }, transaction }
      );

      await queryInterface.sequelize.query(
        `UPDATE projects SET created_by = :userId WHERE created_by IS NULL;`,
        { replacements: { userId: defaultUserId }, transaction }
      );

      // Set NOT NULL constraints
      await queryInterface.changeColumn('testcases', 'created_by', {
        type: Sequelize.UUID,
        allowNull: false,
      }, { transaction });

      await queryInterface.changeColumn('modules', 'created_by', {
        type: Sequelize.UUID,
        allowNull: false,
      }, { transaction });

      await queryInterface.changeColumn('projects', 'created_by', {
        type: Sequelize.UUID,
        allowNull: false,
      }, { transaction });

      await transaction.commit();
      console.log('✅ Fixed NULL values successfully!');
      
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Failed:', error.message);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Allow NULL again
    await queryInterface.changeColumn('testcases', 'created_by', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    await queryInterface.changeColumn('modules', 'created_by', {
      type: Sequelize.UUID,
      allowNull: true,
    });

    await queryInterface.changeColumn('projects', 'created_by', {
      type: Sequelize.UUID,
      allowNull: true,
    });
  }
};