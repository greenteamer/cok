# Tasks: Add Posts GraphQL Resource

## 1. Database Schema

- [x] **Create migration file**: Create `apps/api/src/db/migrations/002_add_posts_table.sql`
- [x] **Write SQL schema**: Define posts table with all fields and constraints
- [x] **Add indexes**: Create indexes for author_id, slug, status, published_at
- [x] **Test migration**: Run migration and verify table structure with SQLite CLI

## 2. GraphQL Type Definitions

- [x] **Create Post type file**: Create `apps/api/src/schema/types/Post.ts`
- [x] **Define PostRow interface**: TypeScript interface matching database schema
- [x] **Define PostStatus enum**: Pothos enum for DRAFT/PUBLISHED
- [x] **Define Post object type**: Pothos objectRef with all fields
- [x] **Implement author resolver**: Resolve author field by querying users table
- [x] **Parse tags JSON**: Convert database JSON string to GraphQL array

## 3. GraphQL Input Types

- [x] **Define CreatePostInput**: Input type for creating posts
- [x] **Define UpdatePostInput**: Input type for updating posts (all optional)
- [x] **Define PostFilters**: Input type for filtering posts by author, status, tag

## 4. GraphQL Queries

- [x] **Implement posts query**: List posts with pagination, sorting, and filtering
  - Support limit/offset pagination
  - Support sort parameter (e.g., "published_at_DESC")
  - Support filtering by author, status, tag
  - Validate tag filter with JSON_EXTRACT if filtering by tag
- [x] **Implement postsCount query**: Return total count with filter support
- [x] **Implement post query**: Get single post by ID (nullable)
- [x] **Implement postBySlug query**: Get single post by slug (nullable)

## 5. GraphQL Mutations

- [x] **Implement createPost mutation**:
  - Validate required fields (title, slug, content)
  - Validate slug format (lowercase, hyphens only)
  - Get author_id from input (future: from auth context)
  - Serialize tags array to JSON
  - Handle unique constraint violation on slug
  - Return created post
- [x] **Implement updatePost mutation**:
  - Build dynamic UPDATE query for provided fields
  - Validate slug format if provided
  - Serialize tags if provided
  - Update updated_at timestamp
  - Return updated post
- [x] **Implement deletePost mutation**:
  - Delete post by ID
  - Return DeletePayload with success status

## 6. Schema Registration

- [x] **Import Post type**: Import from Post.ts in `apps/api/src/schema/index.ts`
- [x] **Export schema**: Ensure posts queries/mutations appear in exported schema
- [x] **Generate SDL**: Run server to regenerate `apps/api/schema.graphql`

## 7. Testing & Validation

- [x] **Test create post**: Create post via GraphQL with all fields
- [x] **Test create minimal post**: Create post with only required fields
- [x] **Test slug uniqueness**: Attempt to create duplicate slug, verify error
- [x] **Test posts query**: Query posts with filters (by author, status, tag)
- [x] **Test sorting**: Query posts with different sort parameters
- [x] **Test pagination**: Query with limit/offset
- [x] **Test post by ID**: Query single post by ID
- [x] **Test post by slug**: Query single post by slug
- [x] **Test update post**: Update various fields
- [x] **Test delete post**: Delete post and verify removal
- [x] **Test author relationship**: Verify author field resolves correctly
- [ ] **Test cascade delete**: Delete user and verify posts are deleted
- [x] **Validate schema**: Run `openspec validate add-posts-graphql-resource --strict`

## 8. Documentation

- [x] **Update schema comments**: Add descriptions to types, fields, and mutations
- [x] **Test GraphQL introspection**: Verify descriptions appear in GraphiQL/Playground

## Dependencies Between Tasks

- Tasks 1 must complete before any database-dependent tasks
- Tasks 2-3 can be done in parallel
- Tasks 4-5 depend on tasks 2-3
- Task 6 depends on tasks 2-5
- Task 7 depends on tasks 1-6
- Task 8 can be done throughout

## Notes

- Follow User.ts as reference implementation
- Use Effect-based queries for database access
- Reuse existing DeletePayload type for delete mutation
- Tags stored as JSON string in database, parsed to array in GraphQL
- Author field resolver creates separate query (N+1 acceptable for MVP)
