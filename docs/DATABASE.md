# Database Design

> SQLite database schema and migration strategy for Core of Keen

**Last Updated:** 2025-11-17

## TL;DR (AI Quick Reference)

**What:** SQLite 3 via better-sqlite3 (zero-config, single file)
**Location:** `apps/api/data/database.db` (gitignored)
**Tables:** users, posts, resumes, sessions
**Relationships:** User → Posts (1:N), User → Resume (1:1), User → Sessions (1:N)
**Migrations:** Numbered SQL files in `apps/api/src/db/migrations/`
**ID Strategy:** UUID-like hex strings via `lower(hex(randomblob(16)))`

**Quick Links:**
- Schema ERD: L58-103
- Table definitions: L107-229
- Relationships: L230-300
- Indexes: L302-335
- Migrations: L336-454
- Query patterns: L456-580

**Why SQLite:** Simple start, fast for read-heavy, easy PostgreSQL migration later (see ADR-004)

**See Full Doc:** Details start at line 18

---

## Table of Contents

- [Overview](#overview)
- [Database Schema](#database-schema)
- [Table Definitions](#table-definitions)
- [Relationships](#relationships)
- [Indexes](#indexes)
- [Migrations](#migrations)
- [Query Patterns](#query-patterns)
- [Future Considerations](#future-considerations)

## Overview

### Technology Choice

**Database:** SQLite 3 with `better-sqlite3`

**Why SQLite?** (See [ADR-004](./adr/004-sqlite-database.md))
- ✅ Zero configuration
- ✅ Perfect for early stages
- ✅ Fast for read-heavy workloads
- ✅ Easy to backup (single file)
- ✅ Easy to migrate to PostgreSQL later

**When to migrate:** When you need:
- Concurrent writes at scale
- Advanced full-text search
- Horizontal scaling
- Row-level security

### Database Location

```
apps/api/
├── src/
│   └── db/
│       ├── Database.res         # DB connection & setup
│       ├── migrations/          # SQL migration files
│       │   ├── 001_initial.sql
│       │   ├── 002_add_resumes.sql
│       │   └── ...
│       └── queries/             # Query builders
│           ├── Users.res
│           ├── Posts.res
│           └── Resumes.res
└── data/
    └── database.db              # SQLite database file (gitignored)
```

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────────┐
│       users         │
├─────────────────────┤
│ id (PK)            │
│ name               │
│ email (UNIQUE)     │
│ password_hash      │
│ role               │
│ created_at         │
│ updated_at         │
└──────────┬──────────┘
           │
           │ 1:N
           │
┌──────────▼──────────┐     ┌─────────────────────┐
│       posts         │     │      resumes        │
├─────────────────────┤     ├─────────────────────┤
│ id (PK)            │     │ id (PK)            │
│ title              │     │ user_id (FK) (UNQ) │◄─── 1:1
│ content            │     │ pdf_url            │
│ excerpt            │     │ data (JSON)        │
│ status             │     │ created_at         │
│ author_id (FK)     │────►│ updated_at         │
│ created_at         │     └─────────────────────┘
│ updated_at         │
│ published_at       │
└─────────────────────┘

┌─────────────────────┐
│      sessions       │
├─────────────────────┤
│ id (PK)            │
│ user_id (FK)       │───┐
│ token              │   │
│ expires_at         │   │ N:1
│ created_at         │   │
└─────────────────────┘   │
                          │
                          ▼
                    ┌──────────┐
                    │  users   │
                    └──────────┘
```

## Table Definitions

### users

```sql
CREATE TABLE users (
  id                TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name              TEXT NOT NULL,
  email             TEXT NOT NULL UNIQUE,
  password_hash     TEXT NOT NULL,
  role              TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

**Fields:**
- `id`: UUID-like hex string (primary key)
- `name`: User's display name
- `email`: Unique email address (used for login)
- `password_hash`: Bcrypt hash of password
- `role`: Either 'USER' or 'ADMIN'
- `created_at`, `updated_at`: ISO 8601 timestamps

**Constraints:**
- Email must be unique
- Role must be 'USER' or 'ADMIN'

### posts

```sql
CREATE TABLE posts (
  id            TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  title         TEXT NOT NULL,
  content       TEXT NOT NULL,
  excerpt       TEXT,
  status        TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  author_id     TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
  published_at  TEXT,

  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_published_at ON posts(published_at);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
```

**Fields:**
- `id`: UUID-like hex string (primary key)
- `title`: Post title
- `content`: Post content (markdown)
- `excerpt`: Short preview text (optional)
- `status`: 'DRAFT', 'PUBLISHED', or 'ARCHIVED'
- `author_id`: Foreign key to users table
- `published_at`: Timestamp when post was published (null if not published)

**Constraints:**
- Author must exist in users table
- Status must be one of the valid values
- Cascade delete: deleting user deletes their posts

### resumes

```sql
CREATE TABLE resumes (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id     TEXT NOT NULL UNIQUE,
  pdf_url     TEXT,
  data        TEXT NOT NULL,  -- JSON blob
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_resumes_user_id ON resumes(user_id);
```

**Fields:**
- `id`: UUID-like hex string (primary key)
- `user_id`: Foreign key to users table (unique - one resume per user)
- `pdf_url`: URL/path to PDF version (optional)
- `data`: JSON blob with structured resume data
- `created_at`, `updated_at`: ISO 8601 timestamps

**Constraints:**
- One resume per user (unique constraint on user_id)
- Cascade delete: deleting user deletes their resume

### sessions

```sql
CREATE TABLE sessions (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id     TEXT NOT NULL,
  token       TEXT NOT NULL UNIQUE,
  expires_at  TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
```

**Fields:**
- `id`: UUID-like hex string (primary key)
- `user_id`: Foreign key to users table
- `token`: JWT or session token (unique)
- `expires_at`: When the session expires
- `created_at`: When the session was created

**Constraints:**
- Token must be unique
- Cascade delete: deleting user deletes their sessions

## Relationships

### One-to-Many: User → Posts

```sql
-- Get all posts by a user
SELECT * FROM posts WHERE author_id = ?;

-- Get post with author
SELECT p.*, u.name as author_name
FROM posts p
JOIN users u ON p.author_id = u.id
WHERE p.id = ?;
```

**ReScript:**
```rescript
// Get user's posts
let getPostsByUser = (db, userId) => {
  db
  ->Database.prepare("SELECT * FROM posts WHERE author_id = ?")
  ->Statement.all([userId])
  ->Array.map(Post.fromRow)
}
```

### One-to-One: User → Resume

```sql
-- Get user's resume
SELECT * FROM resumes WHERE user_id = ?;

-- Upsert resume
INSERT INTO resumes (user_id, data)
VALUES (?, ?)
ON CONFLICT(user_id)
DO UPDATE SET
  data = excluded.data,
  updated_at = datetime('now');
```

**ReScript:**
```rescript
// Upsert resume
let upsertResume = (db, userId, data) => {
  db
  ->Database.prepare(`
    INSERT INTO resumes (user_id, data)
    VALUES (?, ?)
    ON CONFLICT(user_id)
    DO UPDATE SET
      data = excluded.data,
      updated_at = datetime('now')
  `)
  ->Statement.run([userId, data])
}
```

### One-to-Many: User → Sessions

```sql
-- Get all active sessions for user
SELECT * FROM sessions
WHERE user_id = ?
AND expires_at > datetime('now');

-- Cleanup expired sessions
DELETE FROM sessions
WHERE expires_at < datetime('now');
```

## Indexes

### Purpose

Indexes speed up queries but slow down writes. Index columns that are:
- Frequently queried
- Used in WHERE clauses
- Used in JOIN conditions
- Used in ORDER BY clauses

### Created Indexes

| Table | Index | Columns | Purpose |
|-------|-------|---------|---------|
| users | `idx_users_email` | email | Login queries |
| users | `idx_users_role` | role | Filter by role |
| posts | `idx_posts_author_id` | author_id | Get user's posts |
| posts | `idx_posts_status` | status | Filter published posts |
| posts | `idx_posts_published_at` | published_at | Sort by publish date |
| posts | `idx_posts_created_at` | created_at DESC | Sort by creation date |
| resumes | `idx_resumes_user_id` | user_id | Get user's resume |
| sessions | `idx_sessions_token` | token | Verify session token |
| sessions | `idx_sessions_user_id` | user_id | Get user's sessions |
| sessions | `idx_sessions_expires_at` | expires_at | Cleanup expired sessions |

### Query Performance

```sql
-- Use EXPLAIN QUERY PLAN to verify index usage
EXPLAIN QUERY PLAN
SELECT * FROM posts WHERE author_id = '123';

-- Output should show: SEARCH posts USING INDEX idx_posts_author_id
```

## Migrations

### Migration Strategy

We use **numbered SQL migration files**:

```
apps/api/src/db/migrations/
├── 001_initial.sql           # Initial schema
├── 002_add_resumes.sql       # Add resumes table
├── 003_add_sessions.sql      # Add sessions table
└── ...
```

### Migration Format

```sql
-- Migration: 001_initial
-- Description: Initial database schema with users and posts
-- Date: 2025-11-17

BEGIN TRANSACTION;

-- Users table
CREATE TABLE users (
  -- ... (see above)
);

-- Posts table
CREATE TABLE posts (
  -- ... (see above)
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_posts_author_id ON posts(author_id);

-- Seed admin user (password: "admin123")
INSERT INTO users (id, name, email, password_hash, role)
VALUES (
  'admin-001',
  'Admin User',
  'admin@example.com',
  '$2b$10$...hashed_password...',
  'ADMIN'
);

COMMIT;
```

### Running Migrations

**ReScript migration runner:**

```rescript
// apps/api/src/db/Database.res
module Migrations = {
  let migrations = [
    ("001_initial", %raw(`require('./migrations/001_initial.sql')`)),
    ("002_add_resumes", %raw(`require('./migrations/002_add_resumes.sql')`)),
  ]

  let runMigrations = (db) => {
    // Create migrations tracking table
    db->exec(`
      CREATE TABLE IF NOT EXISTS migrations (
        id TEXT PRIMARY KEY,
        applied_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `)

    // Run pending migrations
    migrations->Array.forEach(((id, sql)) => {
      let exists = db
        ->prepare("SELECT 1 FROM migrations WHERE id = ?")
        ->get([id])

      if Option.isNone(exists) {
        Console.log(`Running migration: ${id}`)
        db->exec(sql)
        db
          ->prepare("INSERT INTO migrations (id) VALUES (?)")
          ->run([id])
        Console.log(`✓ Migration ${id} applied`)
      }
    })
  }
}
```

**Usage:**
```rescript
// On server startup
let db = Database.open("./data/database.db")
Database.Migrations.runMigrations(db)
```

### Rolling Back Migrations

**Not supported** - SQLite doesn't have built-in rollback

**Instead:**
- Keep database backups
- Test migrations thoroughly
- Use transactions (BEGIN/COMMIT/ROLLBACK)
- Write careful migrations

**Backup before migration:**
```bash
# Backup database
cp data/database.db data/database.db.backup

# Run migration
node apps/api/dist/migrate.js

# If something goes wrong, restore
cp data/database.db.backup data/database.db
```

## Query Patterns

### Common Patterns

#### Get All Published Posts

```sql
SELECT * FROM posts
WHERE status = 'PUBLISHED'
ORDER BY published_at DESC
LIMIT ? OFFSET ?;
```

```rescript
let getPublishedPosts = (db, ~limit=20, ~offset=0) => {
  db
  ->prepare(`
    SELECT * FROM posts
    WHERE status = 'PUBLISHED'
    ORDER BY published_at DESC
    LIMIT ? OFFSET ?
  `)
  ->all([limit, offset])
  ->Array.map(Post.fromRow)
}
```

#### Get Post with Author

```sql
SELECT
  p.*,
  u.id as author_id,
  u.name as author_name,
  u.email as author_email
FROM posts p
JOIN users u ON p.author_id = u.id
WHERE p.id = ?;
```

```rescript
let getPostWithAuthor = (db, postId) => {
  db
  ->prepare(`
    SELECT
      p.*,
      u.id as author_id,
      u.name as author_name,
      u.email as author_email
    FROM posts p
    JOIN users u ON p.author_id = u.id
    WHERE p.id = ?
  `)
  ->get([postId])
  ->Option.map(row => {
    post: Post.fromRow(row),
    author: User.fromRow(row, ~prefix="author_")
  })
}
```

#### Search Posts

```sql
-- Simple search (Phase 1)
SELECT * FROM posts
WHERE status = 'PUBLISHED'
AND (title LIKE ? OR content LIKE ?)
LIMIT ?;

-- Full-text search (Phase 3, requires FTS5)
SELECT * FROM posts_fts
WHERE posts_fts MATCH ?
LIMIT ?;
```

```rescript
let searchPosts = (db, query, ~limit=20) => {
  let pattern = `%${query}%`
  db
  ->prepare(`
    SELECT * FROM posts
    WHERE status = 'PUBLISHED'
    AND (title LIKE ? OR content LIKE ?)
    LIMIT ?
  `)
  ->all([pattern, pattern, limit])
  ->Array.map(Post.fromRow)
}
```

### Transactions

```rescript
// Create post and update user stats atomically
let createPostWithStats = (db, authorId, postData) => {
  db->begin()
  try {
    // Insert post
    let post = db
      ->prepare(`
        INSERT INTO posts (title, content, author_id)
        VALUES (?, ?, ?)
      `)
      ->run([postData.title, postData.content, authorId])

    // Update user stats (hypothetical)
    db
      ->prepare(`
        UPDATE users
        SET post_count = post_count + 1
        WHERE id = ?
      `)
      ->run([authorId])

    db->commit()
    Ok(post)
  } catch {
  | err => {
      db->rollback()
      Error(err)
    }
  }
}
```

## Future Considerations

### Full-Text Search (FTS5)

When search becomes important:

```sql
-- Create FTS5 virtual table
CREATE VIRTUAL TABLE posts_fts USING fts5(
  title,
  content,
  content=posts,
  content_rowid=id
);

-- Triggers to keep FTS in sync
CREATE TRIGGER posts_ai AFTER INSERT ON posts BEGIN
  INSERT INTO posts_fts(rowid, title, content)
  VALUES (new.id, new.title, new.content);
END;

-- Search with FTS5
SELECT * FROM posts
WHERE id IN (
  SELECT rowid FROM posts_fts
  WHERE posts_fts MATCH 'query'
)
LIMIT 20;
```

### JSON Queries (SQLite 3.38+)

```sql
-- Query JSON fields
SELECT
  id,
  json_extract(data, '$.name') as name,
  json_extract(data, '$.skills') as skills
FROM resumes
WHERE json_extract(data, '$.yearsExperience') > 5;
```

### Migration to PostgreSQL

When you outgrow SQLite:

**Schema changes:**
```sql
-- SQLite
id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16))))

-- PostgreSQL
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
```

**Data migration:**
```bash
# Export from SQLite
sqlite3 database.db .dump > dump.sql

# Import to PostgreSQL (after schema conversion)
psql -d mydb -f converted_dump.sql
```

**Query changes:**
- Replace `datetime('now')` with `CURRENT_TIMESTAMP`
- Replace `||` (string concat) with `CONCAT()`
- Adjust LIKE patterns for case sensitivity

## Related Documentation

- [Architecture Guide](./ARCHITECTURE.md) - System architecture
- [GraphQL Schema](./GRAPHQL_SCHEMA.md) - API schema
- [ADR-004: SQLite Database](./adr/004-sqlite-database.md) - Why SQLite

---

**Database File:** `apps/api/data/database.db` (gitignored)
**Migrations:** `apps/api/src/db/migrations/`
