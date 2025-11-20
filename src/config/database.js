// src/config/database.js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'nammaqa',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres', // set in .env
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',
    logging: false, // set to console.log if you want to see queries
  }
);

module.exports = sequelize;
