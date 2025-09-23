import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

const run = async () => {
  const email = `test_${Date.now()}@example.com`;
  const username = `test_${Math.floor(Math.random() * 100000)}`;
  const passwordHash = await bcrypt.hash('password123', 12);
  try {
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    console.log('Existing lookup:', existing);
    const [result] = await pool.execute(
      `INSERT INTO users (username, email, password_hash, phone_number, verification_code, verification_expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        username,
        email,
        passwordHash,
        null,
        '654321',
        new Date(Date.now() + 10 * 60 * 1000)
      ]
    );
    console.log('Inserted user id:', result.insertId);
  } catch (e) {
    console.error('Direct insert error:', e);
  } finally {
    await pool.end();
  }
};

run();


