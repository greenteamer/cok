# posts-graphql-api Specification Delta

## Purpose

This delta modifies the posts-graphql-api spec to add authorization requirements for post mutations while keeping query operations public.

## MODIFIED Requirements

### Requirement: Posts Mutation Operations

The system SHALL enforce authentication and ownership-based authorization on all post mutations using the centralized authorization system.

#### Scenario: Create post requires authentication
- **WHEN** the createPost mutation is executed
- **THEN** the resolver calls `authorize(ctx.user, ["post", "create"])`
- **AND** authorization is checked BEFORE any database operations
- **AND** the mutation proceeds only if user is authenticated (any role)
- **AND** unauthenticated requests fail with "Authentication required" error

#### Scenario: Update post requires ownership check
- **WHEN** the updatePost mutation is executed with a post ID
- **THEN** the resolver fetches the post's author_id from the database
- **AND** calls `authorize(ctx.user, ["post", "update"], {resourceType: "post", ownerId: post.author_id})`
- **AND** authorization is checked BEFORE any update operations

#### Scenario: Delete post requires ownership check
- **WHEN** the deletePost mutation is executed with a post ID
- **THEN** the resolver fetches the post's author_id from the database
- **AND** calls `authorize(ctx.user, ["post", "delete"], {resourceType: "post", ownerId: post.author_id})`
- **AND** authorization is checked BEFORE any delete operations

#### Scenario: Create post as authenticated user succeeds
- **WHEN** an authenticated user (USER or ADMIN role) executes createPost
- **AND** provides valid input (title, slug, content)
- **THEN** authorization check passes
- **AND** a new post is created in the database
- **AND** the post's author_id is set to the authenticated user's ID
- **AND** the created Post is returned with a generated ID

#### Scenario: Create post without authentication fails
- **WHEN** an unauthenticated user executes createPost
- **THEN** authorization returns Error(InvalidCredentials)
- **AND** the mutation throws error "Authentication required"
- **AND** no post is created in the database

#### Scenario: Update own post as author succeeds
- **WHEN** a user executes updatePost on a post they authored
- **AND** provides valid update fields
- **THEN** ownership check passes (user.id equals post.author_id)
- **AND** authorization check passes
- **AND** the post is updated in the database
- **AND** updated_at timestamp is set to current time
- **AND** the updated Post is returned

#### Scenario: Update other user's post as non-admin fails
- **WHEN** a USER role user executes updatePost on a post authored by another user
- **THEN** ownership check fails (user.id does not equal post.author_id)
- **AND** authorization returns Error(InsufficientPermissions)
- **AND** the mutation throws error "Access denied: Insufficient permissions"
- **AND** the post is not modified

#### Scenario: Update any post as admin succeeds
- **WHEN** an ADMIN role user executes updatePost on any post (regardless of author)
- **THEN** admin bypass applies (canModify returns true for admins)
- **AND** authorization check passes
- **AND** the post is updated successfully
- **AND** the updated Post is returned

#### Scenario: Delete own post as author succeeds
- **WHEN** a user executes deletePost on a post they authored
- **THEN** ownership check passes
- **AND** authorization check passes
- **AND** the post is removed from the database
- **AND** a DeletePayload is returned with success = true and the post's ID

#### Scenario: Delete other user's post as non-admin fails
- **WHEN** a USER role user executes deletePost on a post authored by another user
- **THEN** ownership check fails
- **AND** authorization returns Error(InsufficientPermissions)
- **AND** the mutation throws error "Access denied: Insufficient permissions"
- **AND** the post is not deleted

#### Scenario: Delete any post as admin succeeds
- **WHEN** an ADMIN role user executes deletePost on any post
- **THEN** admin bypass applies
- **AND** authorization check passes
- **AND** the post is deleted successfully

#### Scenario: Update non-existent post fails gracefully
- **WHEN** updatePost is executed with a post ID that doesn't exist
- **THEN** the initial database query returns no results
- **AND** the mutation throws error "Post not found"
- **AND** authorization is NOT performed (fail fast on missing resource)
- **AND** no further database operations occur

#### Scenario: Delete non-existent post fails gracefully
- **WHEN** deletePost is executed with a post ID that doesn't exist
- **THEN** the initial database query returns no results
- **AND** the mutation throws error "Post not found"
- **AND** authorization is NOT performed
- **AND** no database changes occur

### Requirement: Posts Query Operations

The system SHALL maintain public access to all post query operations without authentication requirements.

#### Scenario: Query posts list without authentication
- **WHEN** the posts query is executed without authentication headers
- **THEN** a list of Post objects is returned
- **AND** NO authorization check is performed
- **AND** the query executes successfully

#### Scenario: Query single post by ID without authentication
- **WHEN** the post(id: ID!) query is executed without authentication
- **THEN** the Post with the matching ID is returned
- **AND** NO authorization check is performed

#### Scenario: Query post by slug without authentication
- **WHEN** the postBySlug(slug: String!) query is executed without authentication
- **THEN** the Post with the matching slug is returned
- **AND** NO authorization check is performed

#### Scenario: Query posts count without authentication
- **WHEN** the postsCount query is executed without authentication
- **THEN** the total number of posts is returned
- **AND** NO authorization check is performed

## ADDED Requirements

### Requirement: Resource Fetching for Ownership

The system SHALL fetch resource ownership information before performing authorization checks on update and delete operations.

#### Scenario: Fetch author_id before updatePost authorization
- **WHEN** updatePost mutation is executed
- **THEN** the resolver executes SQL query: `SELECT author_id FROM posts WHERE id = ?`
- **AND** the query uses the post ID from mutation arguments
- **AND** the query result is used to build resource context for authorization
- **AND** this fetch occurs BEFORE the actual update operation

#### Scenario: Fetch author_id before deletePost authorization
- **WHEN** deletePost mutation is executed
- **THEN** the resolver executes SQL query: `SELECT author_id FROM posts WHERE id = ?`
- **AND** the query uses the post ID from mutation arguments
- **AND** the query result is used to build resource context for authorization
- **AND** this fetch occurs BEFORE the actual delete operation

#### Scenario: Ownership fetch uses indexed query
- **WHEN** author_id is fetched for authorization
- **THEN** the SELECT query uses the primary key index on posts.id
- **AND** query performance is O(1) - fast lookup
- **AND** only the author_id column is selected (not entire row)

### Requirement: Post Authorization Error Messages

The system SHALL provide clear, secure error messages for post mutation authorization failures.

#### Scenario: Authentication error message for posts
- **WHEN** a post mutation fails due to missing authentication
- **THEN** the error message is "Authentication required"
- **AND** the message does NOT reveal:
  - Post IDs or author IDs
  - Which specific post was being accessed
  - Internal authorization logic

#### Scenario: Authorization error message for posts
- **WHEN** a post mutation fails due to insufficient permissions (ownership check)
- **THEN** the error message is "Access denied: Insufficient permissions"
- **AND** the message does NOT reveal:
  - The post's author ID
  - The current user's ID
  - Ownership details

#### Scenario: Resource not found error
- **WHEN** updatePost or deletePost is executed with non-existent post ID
- **THEN** the error message is "Post not found"
- **AND** authorization is NOT performed (fail fast)
- **AND** this prevents leaking post existence information to unauthorized users
