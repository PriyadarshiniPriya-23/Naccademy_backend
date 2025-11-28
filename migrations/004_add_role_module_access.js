const { Client } = require('pg');

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'nammaqa',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function runMigration() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    console.log('🔧 Creating role_module_access table...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS role_module_access (
        id SERIAL PRIMARY KEY,
        role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
        module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (role_id, module_id)
      );
    `);

    console.log('✅ Table created');

    console.log('🔧 Creating indexes...');

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_role_module_access_role_id 
      ON role_module_access(role_id);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_role_module_access_module_id 
      ON role_module_access(module_id);
    `);

    console.log('✅ Indexes created');

    // Verify
    const result = await client.query(`
      SELECT COUNT(*) as count FROM role_module_access;
    `);

    console.log('✅ Migration complete!');
    console.log(`📊 Current records: ${result.rows[0].count}`);

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run if called directly
if (require.main === module) {
  runMigration();
}

module.exports = runMigration;
