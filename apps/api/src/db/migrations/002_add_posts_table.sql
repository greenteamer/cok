-- Migration: 002_add_posts_table
-- Description: Create posts table for blog/content management
-- Date: 2025-11-28

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id                TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  author_id         TEXT NOT NULL,
  title             TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  content           TEXT NOT NULL,
  excerpt           TEXT,
  status            TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED')),
  published_at      TEXT,

  -- SEO fields
  meta_title        TEXT,
  meta_description  TEXT,
  meta_keywords     TEXT,
  og_image_url      TEXT,

  -- Content organization
  tags              TEXT,  -- JSON array: ["tag1", "tag2"]

  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_published_at ON posts(published_at);
