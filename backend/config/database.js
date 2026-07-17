import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'guide_me_careers',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Removed invalid options that produce warnings in mysql2:
  // - acquireTimeout, timeout, reconnect
  // If you need timeouts, use `connectTimeout` or manage retries externally.
  // reconnect behavior should be implemented with a connection pool and retry logic.
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
export const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

export default pool;
