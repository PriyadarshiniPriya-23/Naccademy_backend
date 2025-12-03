'use strict';

const bcrypt = require('bcrypt'); // or bcryptjs
const saltRounds = 10;

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash('Admin@123', saltRounds);

    return queryInterface.bulkInsert('users', [
      {
        name: 'Admin',
        email: 'admin@gmail.com',
        password_hash: hashedPassword,
        role: 'ADMIN',
        created_at: new Date(),
        updated_at: new Date(),
      }
    ]);
  },


  async down(queryInterface, Sequelize) {
    return queryInterface.bulkDelete('users', { email: 'admin@gmail.com' });
  }
};
