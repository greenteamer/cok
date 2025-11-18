import Database from 'better-sqlite3';
import type { Database as DatabaseType } from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file path
const dbPath = join(__dirname, '../../data/database.db');

// Initialize SQLite database
export const db: DatabaseType = new Database(dbPath);

// Enable WAL mode for better concurrent access
db.pragma('journal_mode = WAL');

// Apply performance optimizations
db.pragma('synchronous = NORMAL'); // Balance between safety and performance
db.pragma('cache_size = -64000'); // 64MB cache (negative value = KB)
db.pragma('temp_store = MEMORY'); // Store temporary tables in memory

console.log(`SQLite database initialized at: ${dbPath}`);
console.log(`Journal mode: ${db.pragma('journal_mode', { simple: true })}`);
