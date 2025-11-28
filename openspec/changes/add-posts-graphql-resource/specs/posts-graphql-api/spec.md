# Capability: posts-graphql-api

## Purpose

Provide GraphQL types, queries, and mutations for managing blog posts through the API.

## Target Spec

`graphql-schema`

## ADDED Requirements

### Requirement: Post GraphQL Type

The system SHALL define a Post object type in the GraphQL schema with all post fields and relationships.

#### Scenario: Post type definition
- **WHEN** the GraphQL schema is introspected
- **THEN** a Post object type exists with the following fields:
  - `id` (ID!, non-nullable)
  - `author` (User!, resolved from author_id foreign key)
  - `title` (String!, non-nullable)
  - `slug` (String!, non-nullable)
  - `content` (String!, non-nullable)
  - `excerpt` (String, nullable)
  - `status` (PostStatus!, non-nullable enum)
  - `publishedAt` (String, nullable)
  - `metaTitle` (String, nullable)
  - `metaDescription` (String, nullable)
  - `metaKeywords` (String, nullable)
  - `ogImageUrl` (String, nullable)
  - `tags` ([String!]!, non-nullable array of non-nullable strings)
  - `createdAt` (String!, non-nullable)
  - `updatedAt` (String!, non-nullable)

#### Scenario: Post author relationship resolved
- **WHEN** a Post is queried and the author field is requested
- **THEN** the author field resolves to a User object
- **AND** the User is fetched from the users table using the post's author_id
- **AND** the User includes all requested fields from the query

#### Scenario: Tags array parsed from JSON
- **WHEN** a Post is queried and the tags field is requested
- **THEN** the tags field returns an array of strings
- **AND** the array is parsed from the JSON string stored in the database
- **AND** an empty tags field returns an empty array []

### Requirement: PostStatus Enum

The system SHALL define a PostStatus enum in the GraphQL schema to represent post publication states.

#### Scenario: PostStatus enum definition
- **WHEN** the GraphQL schema is introspected
- **THEN** a PostStatus enum type exists
- **AND** it includes the values: DRAFT, PUBLISHED

#### Scenario: PostStatus used in queries and mutations
- **WHEN** posts are queried or created/updated
- **THEN** the status field accepts only DRAFT or PUBLISHED values
- **AND** invalid status values are rejected with a validation error

### Requirement: Post Input Types

The system SHALL define input types for creating and updating posts.

#### Scenario: CreatePostInput definition
- **WHEN** the GraphQL schema is introspected
- **THEN** a CreatePostInput input type exists with fields:
  - `title` (String!, required)
  - `slug` (String!, required)
  - `content` (String!, required)
  - `excerpt` (String, optional)
  - `status` (PostStatus, optional)
  - `publishedAt` (String, optional)
  - `metaTitle` (String, optional)
  - `metaDescription` (String, optional)
  - `metaKeywords` (String, optional)
  - `ogImageUrl` (String, optional)
  - `tags` ([String!], optional array)

#### Scenario: UpdatePostInput definition
- **WHEN** the GraphQL schema is introspected
- **THEN** an UpdatePostInput input type exists
- **AND** all fields are optional (String, PostStatus, [String!], etc.)
- **AND** at least one field must be provided for the update to succeed

#### Scenario: PostFilters definition
- **WHEN** the GraphQL schema is introspected
- **THEN** a PostFilters input type exists with fields:
  - `authorId` (ID, optional)
  - `status` (PostStatus, optional)
  - `tag` (String, optional, filters posts containing this tag)

### Requirement: Posts Query Operations

The system SHALL provide GraphQL queries for retrieving posts with pagination, sorting, and filtering.

#### Scenario: Query posts list with pagination
- **WHEN** the posts query is executed with limit and offset arguments
- **THEN** a paginated list of Post objects is returned
- **AND** the number of results does not exceed the limit
- **AND** results are offset by the specified amount
- **AND** results are ordered by created_at DESC by default

#### Scenario: Query posts with sorting
- **WHEN** the posts query is executed with a sort argument (e.g., "published_at_DESC")
- **THEN** results are sorted by the specified field and order
- **AND** valid sort fields include: id, title, slug, status, published_at, created_at, updated_at
- **AND** valid sort orders are ASC and DESC
- **AND** invalid sort parameters fall back to default ordering

#### Scenario: Query posts with author filter
- **WHEN** the posts query is executed with filters.authorId
- **THEN** only posts with matching author_id are returned
- **AND** the results exclude posts from other authors

#### Scenario: Query posts with status filter
- **WHEN** the posts query is executed with filters.status = PUBLISHED
- **THEN** only posts with status PUBLISHED are returned
- **AND** DRAFT posts are excluded from results

#### Scenario: Query posts with tag filter
- **WHEN** the posts query is executed with filters.tag = "graphql"
- **THEN** only posts containing "graphql" in their tags array are returned
- **AND** posts without the tag are excluded

#### Scenario: Query posts count
- **WHEN** the postsCount query is executed
- **THEN** the total number of posts is returned as an integer
- **AND** the count respects any filters provided

#### Scenario: Query single post by ID
- **WHEN** the post(id: ID!) query is executed
- **THEN** the Post with the matching ID is returned
- **OR** null is returned if no post exists with that ID

#### Scenario: Query single post by slug
- **WHEN** the postBySlug(slug: String!) query is executed
- **THEN** the Post with the matching slug is returned
- **OR** null is returned if no post exists with that slug

### Requirement: Posts Mutation Operations

The system SHALL provide GraphQL mutations for creating, updating, and deleting posts.

#### Scenario: Create post with required fields
- **WHEN** the createPost mutation is executed with title, slug, and content
- **THEN** a new post is created in the database
- **AND** the created Post is returned with a generated ID
- **AND** default values are applied (status = DRAFT, created_at, updated_at)
- **AND** tags default to an empty array if not provided

#### Scenario: Create post with all fields
- **WHEN** the createPost mutation is executed with all input fields
- **THEN** a new post is created with all provided values
- **AND** tags are serialized to JSON in the database
- **AND** the created Post is returned with all fields

#### Scenario: Create post with duplicate slug fails
- **WHEN** the createPost mutation is executed with a slug that already exists
- **THEN** the mutation fails with a unique constraint error
- **AND** no post is created
- **AND** an error message indicates the slug is already in use

#### Scenario: Update post fields
- **WHEN** the updatePost mutation is executed with an ID and input fields
- **THEN** the specified fields are updated in the database
- **AND** unspecified fields remain unchanged
- **AND** updated_at is automatically set to the current timestamp
- **AND** the updated Post is returned

#### Scenario: Update post slug to existing value fails
- **WHEN** the updatePost mutation attempts to change a slug to one that already exists
- **THEN** the mutation fails with a unique constraint error
- **AND** the post remains unchanged

#### Scenario: Update post with no fields fails
- **WHEN** the updatePost mutation is executed with empty input
- **THEN** the mutation fails with a validation error
- **AND** an error message indicates at least one field must be provided

#### Scenario: Update non-existent post fails
- **WHEN** the updatePost mutation is executed with an ID that doesn't exist
- **THEN** the mutation fails with a "Post not found" error
- **AND** no database changes occur

#### Scenario: Delete post
- **WHEN** the deletePost mutation is executed with a valid post ID
- **THEN** the post is removed from the database
- **AND** a DeletePayload is returned with success = true and the deleted post's ID

#### Scenario: Delete non-existent post fails
- **WHEN** the deletePost mutation is executed with an ID that doesn't exist
- **THEN** the mutation fails with a "Post not found" error
- **AND** no database changes occur

### Requirement: Post Validation

The system SHALL validate post data in GraphQL resolvers before database operations.

#### Scenario: Slug format validation
- **WHEN** a post is created or updated with a slug
- **THEN** the slug is validated to contain only lowercase letters, numbers, and hyphens
- **AND** invalid characters cause the mutation to fail with a validation error

#### Scenario: Required field validation on create
- **WHEN** the createPost mutation is executed without required fields
- **THEN** the mutation fails with a validation error
- **AND** the error indicates which required fields are missing

#### Scenario: Author reference validation
- **WHEN** a post is created with a non-existent author_id
- **THEN** the mutation fails with a foreign key constraint error
- **AND** an error message indicates the author does not exist
