'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('testcases', 'created_by', {
      type: Sequelize.UUID,
      allowNull: false,
      defaultValue: '00000000-0000-0000-0000-000000000000' // TEMP default
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('testcases', 'created_by');
  }
};
