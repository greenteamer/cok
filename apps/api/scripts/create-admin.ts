/**
 * Create an admin user for testing
 *
 * Usage: tsx scripts/create-admin.ts <username> <email> <password>
 */

import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, '../data/database.db');

const [username, email, password] = process.argv.slice(2);

if (!username || !email || !password) {
  console.error('Usage: tsx scripts/create-admin.ts <username> <email> <password>');
  process.exit(1);
}

async function createAdmin() {
  const db = new Database(dbPath);

  try {
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Insert admin user
    const stmt = db.prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(username, email, passwordHash, 'ADMIN');

    console.log('✓ Admin user created successfully!');
    console.log(`  ID: ${result.lastInsertRowid}`);
    console.log(`  Username: ${username}`);
    console.log(`  Email: ${email}`);
    console.log(`  Role: ADMIN`);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      console.error('Error: User with this email already exists');
    } else {
      console.error('Error creating admin user:', error);
    }
    process.exit(1);
  } finally {
    db.close();
  }
}

createAdmin();
