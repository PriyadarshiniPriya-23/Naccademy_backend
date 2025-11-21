'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add "otp" column to "users" table
    await queryInterface.addColumn('users', 'otp', {
      type: Sequelize.STRING(10),  // or Sequelize.TEXT if you prefer
      allowNull: true,
    });
  },

  // async down(queryInterface, Sequelize) {
  //   // Rollback: remove "otp" column
  //   await queryInterface.removeColumn('users', 'otp');
  // },
};
