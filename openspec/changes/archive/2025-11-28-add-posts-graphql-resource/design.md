# Design: Add Posts GraphQL Resource

## Architecture Overview

This change introduces a Posts entity following the existing patterns established by the User type. The architecture spans:

1. **Database layer**: SQLite table with foreign key relationships
2. **GraphQL layer**: Pothos-based type definitions and resolvers
3. **Data access**: Effect-based queries following established patterns

## Database Schema Design

### Posts Table

```sql
CREATE TABLE posts (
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

-- Indexes
CREATE INDEX idx_posts_author_id ON posts(author_id);
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_published_at ON posts(published_at);
```

### Design Decisions

**Slug uniqueness**: Enforced at database level to prevent URL conflicts.

**Status enum**: DRAFT vs PUBLISHED states. Posts can be saved as drafts before publishing.

**Published timestamp**: Separate from created_at to support scheduled publishing (though scheduling logic is out of scope).

**Tags as JSON**: Stored as JSON array string for simplicity. SQLite doesn't have native array types. For more advanced querying, a separate `post_tags` junction table could be added later.

**SEO fields**: Explicit fields for meta tags and Open Graph data. Allows overriding default values derived from title/excerpt.

**Author cascade delete**: When a user is deleted, their posts are also deleted. Alternative would be to set author_id to NULL and keep orphaned posts.

## GraphQL Schema Design

### Type Definitions

```graphql
type Post {
  id: ID!
  author: User!
  title: String!
  slug: String!
  content: String!
  excerpt: String
  status: PostStatus!
  publishedAt: String

  # SEO fields
  metaTitle: String
  metaDescription: String
  metaKeywords: String
  ogImageUrl: String

  # Organization
  tags: [String!]!

  createdAt: String!
  updatedAt: String!
}

enum PostStatus {
  DRAFT
  PUBLISHED
}

input CreatePostInput {
  title: String!
  slug: String!
  content: String!
  excerpt: String
  status: PostStatus
  publishedAt: String
  metaTitle: String
  metaDescription: String
  metaKeywords: String
  ogImageUrl: String
  tags: [String!]
}

input UpdatePostInput {
  title: String
  slug: String
  content: String
  excerpt: String
  status: PostStatus
  publishedAt: String
  metaTitle: String
  metaDescription: String
  metaKeywords: String
  ogImageUrl: String
  tags: [String!]
}

input PostFilters {
  authorId: ID
  status: PostStatus
  tag: String
}

type Query {
  posts(
    limit: Int!
    offset: Int!
    sort: String
    filters: PostFilters
  ): [Post!]!

  postsCount(filters: PostFilters): Int!

  post(id: ID!): Post

  postBySlug(slug: String!): Post
}

type Mutation {
  createPost(input: CreatePostInput!): Post!
  updatePost(id: ID!, input: UpdatePostInput!): Post!
  deletePost(id: ID!): DeletePayload!
}
```

### Design Decisions

**Author field resolver**: The `author` field will resolve to a User by fetching via `author_id` foreign key. This follows GraphQL best practices for relational data.

**Slug-based lookup**: `postBySlug` query supports URL-friendly lookups (e.g., `/blog/my-first-post`).

**Filtering support**: `PostFilters` input type allows querying by author, status, or tag. Extensible for future filters.

**Tags array**: GraphQL exposes tags as `[String!]!` but stores as JSON in database. Resolver will parse/stringify.

**Sort parameter**: Following User pattern with `field_ORDER` format (e.g., "published_at_DESC").

**Reuse DeletePayload**: The existing `DeletePayload` type from User mutations can be reused.

## Implementation Patterns

### Following User.ts Pattern

The Post type will be implemented in `apps/api/src/schema/types/Post.ts` following the same structure as User.ts:

1. **Database row interface**: TypeScript interface matching SQLite schema
2. **Pothos objectRef**: Define Post type with Pothos builder
3. **Field resolvers**: Map database columns to GraphQL fields
4. **Author relationship**: Resolve author field with separate database query
5. **Query fields**: Added with `builder.queryFields()`
6. **Mutation fields**: Added with `builder.mutationFields()`
7. **Effect-based queries**: Use `Effect.runPromise(ctx.database.query(...))`

### Tags Serialization

**In database**: `'["typescript", "graphql", "rescript"]'` (JSON string)

**In GraphQL**: `["typescript", "graphql", "rescript"]` (array)

**Serialization**:
- On write: `JSON.stringify(tags)`
- On read: `JSON.parse(tags_json)`
- Empty tags: `[]` → `'[]'` in database

### Slug Generation

Slug is **user-provided** in this implementation. Automatic slug generation from title can be added later if needed.

**Validation**: Slug must match pattern `[a-z0-9-]+` (lowercase letters, numbers, hyphens).

**Uniqueness**: Database constraint ensures no duplicates.

## Data Access Layer

No new abstraction needed. Follow existing pattern:

```typescript
const posts = await Effect.runPromise(
  ctx.database.query<PostRow>(
    "SELECT * FROM posts WHERE id = ?",
    [args.id]
  )
);
```

Effect-based queries provide error handling and composition capabilities.

## Migration Strategy

New migration file: `002_add_posts_table.sql`

**Migration order**:
1. Create posts table with foreign key to users
2. Create indexes for performance
3. No seed data (empty table initially)

**Rollback**: If needed, drop table and indexes (though project doesn't currently support down migrations).

## Error Handling

Following existing patterns:

- **Not found**: Return `null` for single queries (e.g., `post(id)`)
- **Validation errors**: Throw Error with descriptive message
- **Database errors**: Effect catches and propagates
- **Unique constraint violation**: Catch and return friendly message (e.g., "Slug already exists")

## Testing Strategy

Manual testing via GraphQL Playground:

1. Create post with all fields
2. Create post with minimal fields (defaults applied)
3. Query posts with filtering
4. Update post fields
5. Delete post
6. Verify cascade delete (delete user, posts deleted)
7. Test slug uniqueness constraint

Automated tests are out of scope (no test framework in place yet).

## Performance Considerations

**Indexes**: Added on frequently queried fields:
- `author_id`: For author-based filtering
- `slug`: For slug-based lookups
- `status`: For published/draft filtering
- `published_at`: For chronological ordering

**N+1 query**: The `author` field resolver will create N+1 queries if many posts are fetched. This is acceptable for MVP. DataLoader can be added later if performance becomes an issue.

**Pagination**: Required `limit` and `offset` prevent unbounded queries.

## Security Considerations

**Author assignment**: In mutations, `author_id` should come from authenticated user context, not from input. For now, we'll require it in input, but future auth implementation should override this.

**SQL injection**: Parameterized queries prevent injection.

**XSS**: Content is stored as-is. HTML sanitization should be handled by clients rendering the content.

**Authorization**: Future auth system should restrict:
- Creating posts: Authenticated users only
- Updating/deleting posts: Author or admin only
- Viewing drafts: Author or admin only

## Future Enhancements

Out of scope for this change, but noted for future consideration:

1. **Rich text editor**: Admin UI integration
2. **Image upload**: Dedicated media management system
3. **Comments**: Separate comments table with foreign key to posts
4. **Categories**: More structured than tags, with parent/child relationships
5. **Post revisions**: Version history for content changes
6. **Scheduled publishing**: Background job to publish at specified time
7. **Search**: Full-text search on title and content
8. **DataLoader**: Batch author lookups to prevent N+1 queries
9. **Relay connections**: Cursor-based pagination instead of offset
