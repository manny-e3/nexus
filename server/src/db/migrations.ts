import db from './index';

export function runMigrations(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER  PRIMARY KEY AUTOINCREMENT,
      name       TEXT     NOT NULL,
      email      TEXT     NOT NULL UNIQUE,
      password   TEXT     NOT NULL,
      bio        TEXT     NOT NULL DEFAULT '',
      headline   TEXT     NOT NULL DEFAULT '',
      created_at TEXT     NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT     NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS follows (
      follower_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      following_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (follower_id, following_id)
    );
  `);

  console.log('✅  Database migrations complete');
}
