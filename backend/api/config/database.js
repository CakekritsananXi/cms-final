import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { Pool } from 'pg'; // Assuming you are using 'pg' for PostgreSQL as implied by the changes

dotenv.config();

// Updated database configuration for production readiness, assuming PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/social_media_dashboard',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: parseInt(process.env.DB_POOL_SIZE) || 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  statement_timeout: 10000,
  query_timeout: 10000
});

// Test the connection
export const testConnection = async () => {
  try {
    const connection = await pool.connect(); // Use .connect() for 'pg' Pool
    console.log('Database connected successfully');
    connection.release(); // Use .release() for 'pg' Pool
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
};

export default pool;