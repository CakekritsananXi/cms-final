import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { Pool } from 'pg'; // Assuming you are using 'pg' for PostgreSQL as implied by the changes

dotenv.config();

// Database configuration with connection pooling
const dbConfig = {
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/social_media_dashboard',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
  maxUses: 7500, // Close a connection after it has been used this many times
};

const pool = new Pool(dbConfig);

// Handle pool errors
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Closing database pool...');
  pool.end(() => {
    console.log('Database pool closed.');
    process.exit(0);
  });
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