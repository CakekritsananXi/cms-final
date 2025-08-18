const { Pool } = require('pg');

// Setup test database connection
const testDb = new Pool({
  connectionString: process.env.TEST_DATABASE_URL || 'postgresql://localhost:5432/social_media_test',
  ssl: false
});

// Global test setup
beforeAll(async () => {
  // Create test database schema
  await testDb.query(`
    CREATE SCHEMA IF NOT EXISTS test_schema;
    SET search_path TO test_schema;
  `);
});

// Global test teardown
afterAll(async () => {
  await testDb.end();
});

// Clean up after each test
afterEach(async () => {
  // Clean up test data
  const tables = ['users', 'content', 'analytics', 'teams'];
  for (const table of tables) {
    try {
      await testDb.query(`TRUNCATE TABLE test_schema.${table} CASCADE`);
    } catch (error) {
      // Table might not exist, ignore error
    }
  }
});

module.exports = { testDb };