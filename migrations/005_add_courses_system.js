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

    console.log('🔧 Creating courses table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        domain VARCHAR(100),
        batch_type VARCHAR(50),
        learning_mode VARCHAR(50),
        package VARCHAR(100),
        rating DECIMAL(2,1) DEFAULT 4.0,
        total_reviews INTEGER DEFAULT 0,
        thumbnail_url TEXT,
        status VARCHAR(50) DEFAULT 'ACTIVE',
        price DECIMAL(10,2),
        duration VARCHAR(100),
        instructor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    console.log('✅ Courses table created');

    console.log('🔧 Creating course_enrollments table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS course_enrollments (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        completed_at TIMESTAMPTZ,
        status VARCHAR(50) DEFAULT 'enrolled',
        progress INTEGER DEFAULT 0,
        UNIQUE (course_id, user_id)
      );
    `);
    console.log('✅ Course enrollments table created');

    console.log('🔧 Creating course_modules table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS course_modules (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        order_index INTEGER NOT NULL,
        duration VARCHAR(50),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    console.log('✅ Course modules table created');

    console.log('🔧 Creating course_reviews table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS course_reviews (
        id SERIAL PRIMARY KEY,
        course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        review TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (course_id, user_id)
      );
    `);
    console.log('✅ Course reviews table created');

    console.log('🔧 Creating indexes...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_courses_domain ON courses(domain);
      CREATE INDEX IF NOT EXISTS idx_courses_batch_type ON courses(batch_type);
      CREATE INDEX IF NOT EXISTS idx_courses_learning_mode ON courses(learning_mode);
      CREATE INDEX IF NOT EXISTS idx_courses_package ON courses(package);
      CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
      CREATE INDEX IF NOT EXISTS idx_courses_instructor ON courses(instructor_id);
      CREATE INDEX IF NOT EXISTS idx_course_enrollments_user ON course_enrollments(user_id);
      CREATE INDEX IF NOT EXISTS idx_course_enrollments_course ON course_enrollments(course_id);
    `);
    console.log('✅ Indexes created');

    console.log('✅ Course Management System Created Successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  runMigration();
}

module.exports = runMigration;
