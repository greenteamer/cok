# Capability: posts-data-model

## Purpose

Define the database schema and data model for blog posts in the CoreOfKeen application.

## Target Spec

`database-foundation`

## ADDED Requirements

### Requirement: Posts Table Schema

The system SHALL provide a posts table in SQLite to store blog post data with relationships to users.

#### Scenario: Posts table exists
- **WHEN** the database migrations are applied
- **THEN** a posts table exists with the following columns:
  - `id` (TEXT PRIMARY KEY, auto-generated UUID)
  - `author_id` (TEXT NOT NULL, foreign key to users.id)
  - `title` (TEXT NOT NULL)
  - `slug` (TEXT NOT NULL UNIQUE)
  - `content` (TEXT NOT NULL)
  - `excerpt` (TEXT, nullable)
  - `status` (TEXT NOT NULL, CHECK constraint for 'DRAFT' or 'PUBLISHED', default 'DRAFT')
  - `published_at` (TEXT, nullable)
  - `meta_title` (TEXT, nullable)
  - `meta_description` (TEXT, nullable)
  - `meta_keywords` (TEXT, nullable)
  - `og_image_url` (TEXT, nullable)
  - `tags` (TEXT, nullable, stores JSON array)
  - `created_at` (TEXT NOT NULL, default current timestamp)
  - `updated_at` (TEXT NOT NULL, default current timestamp)
- **AND** the table has a foreign key constraint from author_id to users(id) with CASCADE DELETE

#### Scenario: Slug uniqueness enforced
- **WHEN** an attempt is made to insert a post with a duplicate slug
- **THEN** the database rejects the insert with a UNIQUE constraint error
- **AND** only one post can exist with any given slug value

#### Scenario: Post status validation
- **WHEN** an attempt is made to insert a post with an invalid status value
- **THEN** the database rejects the insert with a CHECK constraint error
- **AND** only 'DRAFT' or 'PUBLISHED' values are accepted

### Requirement: Posts Indexes

The system SHALL provide indexes on the posts table to optimize common query patterns.

#### Scenario: Author lookup optimization
- **WHEN** posts are queried by author_id
- **THEN** the query uses an index on the author_id column
- **AND** lookups by author are performant

#### Scenario: Slug lookup optimization
- **WHEN** a post is queried by slug
- **THEN** the query uses an index on the slug column
- **AND** slug-based lookups are performant

#### Scenario: Status filtering optimization
- **WHEN** posts are filtered by status (DRAFT or PUBLISHED)
- **THEN** the query uses an index on the status column
- **AND** status-based filtering is performant

#### Scenario: Published date sorting optimization
- **WHEN** posts are sorted by published_at timestamp
- **THEN** the query uses an index on the published_at column
- **AND** chronological sorting is performant

### Requirement: Author Cascade Delete

The system SHALL automatically delete a user's posts when the user is deleted.

#### Scenario: User deletion cascades to posts
- **WHEN** a user with existing posts is deleted from the users table
- **THEN** all posts with author_id matching the deleted user's id are automatically deleted
- **AND** no orphaned posts remain in the database

#### Scenario: Post references existing user
- **WHEN** an attempt is made to create a post with a non-existent author_id
- **THEN** the database rejects the insert with a FOREIGN KEY constraint error
- **AND** posts can only reference valid users
