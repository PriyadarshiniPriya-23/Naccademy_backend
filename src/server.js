// src/server.js
require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ DB connection OK');

    // IMPORTANT: do NOT use force:true here
    // await sequelize.sync(); // only if you want auto-create in dev

    app.listen(PORT, () => {
      console.log(`🚀 Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ DB connection failed');
    console.error(err);
    process.exit(1);
  }
}

start();
