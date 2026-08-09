import Database from 'better-sqlite3';
import path from 'path';

// Store the SQLite file one level above server/ (in the repo root)
const DB_PATH = path.join(__dirname, '..', '..', '..', 'nexus.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent-read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export default db;
