
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/social_media_dashboard',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('🔄 Initializing database...');

    // Read and execute schema
    const schemaPath = path.join(__dirname, '../config/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(schema);
      console.log('✅ Database schema created successfully');
    }

    // Check if tables exist
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    
    const { rows } = await pool.query(tablesQuery);
    console.log('📊 Available tables:', rows.map(r => r.table_name));

    // Insert seed data if needed
    await insertSeedData(pool);

    console.log('🎉 Database initialization completed successfully');

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

async function insertSeedData(pool) {
  try {
    // Insert default user roles
    await pool.query(`
      INSERT INTO user_roles (name, permissions) 
      VALUES 
        ('admin', '["all"]'),
        ('editor', '["content:read", "content:write", "calendar:read", "calendar:write"]'),
        ('viewer', '["content:read", "calendar:read", "analytics:read"]')
      ON CONFLICT (name) DO NOTHING
    `);

    // Insert default content pillars
    await pool.query(`
      INSERT INTO content_pillars (name, description, color, target_percentage) 
      VALUES 
        ('Educational', 'Educational and informative content', '#3B82F6', 30),
        ('Entertainment', 'Fun and engaging content', '#10B981', 25),
        ('Promotional', 'Product and service promotion', '#8B5CF6', 20),
        ('Behind the Scenes', 'Company culture and team content', '#F59E0B', 15),
        ('User Generated', 'Customer testimonials and reviews', '#EF4444', 10)
      ON CONFLICT (name) DO NOTHING
    `);

    console.log('✅ Seed data inserted successfully');
  } catch (error) {
    console.error('⚠️ Seed data insertion failed:', error);
    // Don't throw here as this is not critical
  }
}

// Run if called directly
if (require.main === module) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Database initialization failed:', error);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
