// Optional initial-account setup. Supply all credentials through server/.env.
import bcrypt from 'bcryptjs';
import { query, pool } from './db.js';

const required = ['ADMIN_NAME', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exitCode = 1;
} else if (process.env.ADMIN_PASSWORD.length < 12) {
  console.error('ADMIN_PASSWORD must be at least 12 characters long.');
  process.exitCode = 1;
} else {
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
  await query(
    `INSERT INTO users (name, email, password_hash, role, department, designation)
     VALUES ($1, $2, $3, 'admin', 'Human Resources', 'HR Administrator')
     ON CONFLICT(email) DO NOTHING`,
    [process.env.ADMIN_NAME, process.env.ADMIN_EMAIL, passwordHash]
  );
  console.log('Initial administrator account created if it did not already exist.');
}

await pool.end();
