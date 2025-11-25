# GraphQL Schema Design Guide

> Complete guide to GraphQL schema design, conventions, and best practices for Core of Keen

**Last Updated:** 2025-11-17

## TL;DR (AI Quick Reference)

**What:** Code-first GraphQL schema using Pothos (TypeScript)
**Approach:** Code-first (not schema-first) - schema is generated from TypeScript
**Location:** `apps/api/src/schema/` (builder.ts + types/)
**SDL Export:** `apps/api/schema.graphql` (auto-generated for rescript-relay)
**Relay Compliance:** Automatic Node interface + connection pagination via Pothos
**Scalars:** DateTime (ISO 8601), JSON, Upload (future)

**Quick Links:**
- Schema structure: L48-110
- Type definitions: L112-300
- Query design: L300-450
- Mutation design: L450-650
- Pothos patterns: L400-600
- Best practices: L800+

**Key Pattern:** Types + resolvers co-located in `apps/api/src/schema/types/User.ts`, etc.

**Why Code-First:** Full TypeScript type inference, auto Relay compliance, no manual sync (see ADR-005)

**See Full Doc:** Details start at line 18

---

## Table of Contents

- [Overview](#overview)
- [Schema Structure](#schema-structure)
- [Type Definitions](#type-definitions)
- [Naming Conventions](#naming-conventions)
- [Query Design](#query-design)
- [Mutation Design](#mutation-design)
- [Schema Evolution](#schema-evolution)
- [Best Practices](#best-practices)

## Overview

The GraphQL schema is the **single source of truth** for the API contract. It defines:
- Available data types
- Relationships between types
- Operations (queries, mutations, subscriptions)
- Field-level documentation

### Schema-First Approach

We follow a **schema-first** development workflow:

```
1. Design schema in SDL (schema.graphql)
   ↓
2. Generate ReScript types
   ↓
3. Implement resolvers
   ↓
4. Write client queries
   ↓
5. Compile and type-check
```

**Benefits:**
- Clear API contract before implementation
- Easy to review schema changes in PRs
- Documentation lives with types
- Better collaboration between frontend/backend

## Schema Structure

### Complete Schema

```graphql
# ============================================
# Scalars
# ============================================

"""ISO 8601 datetime string (e.g., "2025-11-17T10:30:00Z")"""
scalar DateTime

"""JSON object for flexible data storage"""
scalar JSON

"""File upload scalar"""
scalar Upload

# ============================================
# Enums
# ============================================

"""User role in the system"""
enum Role {
  """Regular user with read access"""
  USER

  """Administrator with full access"""
  ADMIN
}

"""Post status"""
enum PostStatus {
  """Post is being drafted"""
  DRAFT

  """Post is published and visible"""
  PUBLISHED

  """Post is archived"""
  ARCHIVED
}

# ============================================
# Object Types
# ============================================

"""A user in the system"""
type User {
  """Unique identifier"""
  id: ID!

  """User's display name"""
  name: String!

  """User's email address (only visible to owner and admins)"""
  email: String

  """User's role"""
  role: Role!

  """Posts authored by this user"""
  posts: [Post!]!

  """User's resume (if exists)"""
  resume: Resume

  """When the user was created"""
  createdAt: DateTime!

  """When the user was last updated"""
  updatedAt: DateTime!
}

"""A blog post"""
type Post {
  """Unique identifier"""
  id: ID!

  """Post title"""
  title: String!

  """Post content (markdown)"""
  content: String!

  """Post excerpt for previews"""
  excerpt: String

  """Post status"""
  status: PostStatus!

  """Post author"""
  author: User!

  """When the post was created"""
  createdAt: DateTime!

  """When the post was last updated"""
  updatedAt: DateTime!

  """When the post was published (null if not published)"""
  publishedAt: DateTime
}

"""A user's resume"""
type Resume {
  """Unique identifier"""
  id: ID!

  """Resume owner"""
  user: User!

  """URL to PDF version"""
  pdfUrl: String

  """Structured resume data"""
  data: JSON!

  """When the resume was created"""
  createdAt: DateTime!

  """When the resume was last updated"""
  updatedAt: DateTime!
}

# ============================================
# Input Types
# ============================================

"""Input for creating a new post"""
input CreatePostInput {
  """Post title"""
  title: String!

  """Post content (markdown)"""
  content: String!

  """Optional excerpt"""
  excerpt: String

  """Initial status (defaults to DRAFT)"""
  status: PostStatus = DRAFT
}

"""Input for updating an existing post"""
input UpdatePostInput {
  """New title (optional)"""
  title: String

  """New content (optional)"""
  content: String

  """New excerpt (optional)"""
  excerpt: String

  """New status (optional)"""
  status: PostStatus
}

"""Input for creating/updating resume"""
input ResumeInput {
  """Structured resume data as JSON"""
  data: JSON!
}

"""Input for user login"""
input LoginInput {
  """User email"""
  email: String!

  """User password"""
  password: String!
}

"""Input for user registration"""
input RegisterInput {
  """User's display name"""
  name: String!

  """User email"""
  email: String!

  """User password (min 8 characters)"""
  password: String!
}

# ============================================
# Payload Types
# ============================================

"""Response from authentication operations"""
type AuthPayload {
  """JWT token"""
  token: String!

  """Authenticated user"""
  user: User!
}

"""Response from post mutations"""
type PostPayload {
  """The affected post"""
  post: Post!

  """Success message"""
  message: String
}

"""Response from resume mutations"""
type ResumePayload {
  """The affected resume"""
  resume: Resume!

  """Success message"""
  message: String
}

# ============================================
# Query Root
# ============================================

type Query {
  """Get all published posts (public)"""
  posts(
    """Filter by status"""
    status: PostStatus

    """Limit number of results"""
    limit: Int = 20

    """Offset for pagination"""
    offset: Int = 0
  ): [Post!]!

  """Get a single post by ID"""
  post(id: ID!): Post

  """Get all users (admin only)"""
  users: [User!]!

  """Get a single user by ID"""
  user(id: ID!): User

  """Get the currently authenticated user"""
  me: User

  """Get a user's resume"""
  resume(userId: ID!): Resume

  """Search posts by title or content"""
  searchPosts(query: String!): [Post!]!
}

# ============================================
# Mutation Root
# ============================================

type Mutation {
  # Authentication
  """Register a new user"""
  register(input: RegisterInput!): AuthPayload!

  """Login with email and password"""
  login(input: LoginInput!): AuthPayload!

  """Logout current user"""
  logout: Boolean!

  # Posts
  """Create a new post (authenticated)"""
  createPost(input: CreatePostInput!): PostPayload!

  """Update an existing post (author or admin)"""
  updatePost(id: ID!, input: UpdatePostInput!): PostPayload!

  """Delete a post (author or admin)"""
  deletePost(id: ID!): Boolean!

  """Publish a draft post (author or admin)"""
  publishPost(id: ID!): PostPayload!

  # Resume
  """Create or update resume (authenticated)"""
  upsertResume(input: ResumeInput!): ResumePayload!

  """Upload resume PDF"""
  uploadResumePDF(file: Upload!): ResumePayload!

  """Delete resume (authenticated)"""
  deleteResume: Boolean!
}

# ============================================
# Subscription Root (Future)
# ============================================

type Subscription {
  """Subscribe to new posts"""
  postCreated: Post!

  """Subscribe to post updates"""
  postUpdated(id: ID!): Post!
}
```

## Type Definitions

### Object Types

Object types represent entities in your system:

```graphql
type Post {
  id: ID!
  title: String!
  author: User!
}
```

**Guidelines:**
- Use descriptive names (PascalCase)
- Always include an `id: ID!` field
- Add timestamps: `createdAt`, `updatedAt`
- Document every field with `""" """` comments
- Mark non-null fields with `!`

### Scalar Types

#### Built-in Scalars

| Scalar | Description | Example |
|--------|-------------|---------|
| `Int` | 32-bit integer | `42` |
| `Float` | Double-precision float | `3.14` |
| `String` | UTF-8 string | `"Hello"` |
| `Boolean` | True or false | `true` |
| `ID` | Unique identifier (serialized as string) | `"123"` |

#### Custom Scalars

```graphql
"""ISO 8601 datetime string"""
scalar DateTime

"""JSON object"""
scalar JSON

"""File upload"""
scalar Upload
```

**Implementation:**
```rescript
// packages/graphql-schema/src/Scalars.res

module DateTime = {
  type t = Js.Date.t

  let serialize = (date: t): string => {
    date->Js.Date.toISOString
  }

  let parseValue = (value: string): result<t, string> => {
    try {
      Ok(Js.Date.fromString(value))
    } catch {
    | _ => Error("Invalid datetime format")
    }
  }
}
```

### Enum Types

```graphql
enum Role {
  """Regular user"""
  USER

  """Administrator"""
  ADMIN
}
```

**ReScript representation:**
```rescript
type role = [#USER | #ADMIN]
```

**Guidelines:**
- Use SCREAMING_SNAKE_CASE
- Document each value
- Keep enum values stable (don't rename without versioning)

### Input Types

Input types are used for mutation arguments:

```graphql
input CreatePostInput {
  title: String!
  content: String!
  status: PostStatus = DRAFT  # Default value
}
```

**Guidelines:**
- Suffix with `Input`
- Use for grouped mutation arguments
- Provide default values where appropriate
- Make required fields non-null (`!`)

### Interface Types (Future)

```graphql
interface Node {
  id: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Post implements Node {
  id: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
  title: String!
}

type User implements Node {
  id: ID!
  createdAt: DateTime!
  updatedAt: DateTime!
  name: String!
}
```

**Use interfaces for:**
- Shared fields across types
- Polymorphic queries
- Relay-style pagination

### Union Types (Future)

```graphql
union SearchResult = Post | User

type Query {
  search(query: String!): [SearchResult!]!
}
```

**Client usage:**
```rescript
module SearchQuery = %relay(`
  query SearchQuery($query: String!) {
    search(query: $query) {
      ... on Post {
        id
        title
      }
      ... on User {
        id
        name
      }
    }
  }
`)
```

## Naming Conventions

### Types

| Type | Convention | Example |
|------|-----------|---------|
| **Object types** | PascalCase | `User`, `Post`, `Resume` |
| **Input types** | PascalCase + `Input` | `CreatePostInput` |
| **Payload types** | PascalCase + `Payload` | `AuthPayload` |
| **Enum types** | PascalCase | `Role`, `PostStatus` |
| **Enum values** | SCREAMING_SNAKE_CASE | `ADMIN`, `PUBLISHED` |
| **Scalars** | PascalCase | `DateTime`, `JSON` |

### Fields

| Field Type | Convention | Example |
|-----------|-----------|---------|
| **Regular fields** | camelCase | `firstName`, `createdAt` |
| **ID fields** | `id` | Always just `id` |
| **Foreign keys** | Object name + `Id` | `userId`, `postId` |
| **Timestamps** | `createdAt`, `updatedAt` | Standard names |
| **Booleans** | Prefix with `is`, `has` | `isPublished`, `hasResume` |

### Operations

| Operation | Convention | Example |
|-----------|-----------|---------|
| **Queries (single)** | Singular noun | `user`, `post`, `resume` |
| **Queries (list)** | Plural noun | `users`, `posts`, `resumes` |
| **Queries (current)** | `me` | Current user |
| **Mutations (create)** | `create` + Type | `createPost` |
| **Mutations (update)** | `update` + Type | `updatePost` |
| **Mutations (delete)** | `delete` + Type | `deletePost` |
| **Mutations (upsert)** | `upsert` + Type | `upsertResume` |
| **Mutations (action)** | Verb + Type | `publishPost`, `archivePost` |

## Query Design

### Fetching Single Records

```graphql
type Query {
  """Get a post by ID"""
  post(id: ID!): Post

  """Get a user by ID"""
  user(id: ID!): User
}
```

**Client usage:**
```rescript
module PostQuery = %relay(`
  query PostQuery($id: ID!) {
    post(id: $id) {
      id
      title
      content
      author {
        name
      }
    }
  }
`)
```

### Fetching Lists

```graphql
type Query {
  """Get all posts"""
  posts(
    status: PostStatus
    limit: Int = 20
    offset: Int = 0
  ): [Post!]!
}
```

**Guidelines:**
- Provide pagination parameters (`limit`, `offset`)
- Default to reasonable limits (10-50 items)
- Add filtering parameters when useful
- Return non-null arrays (`[Post!]!`)

### Current User Query

```graphql
type Query {
  """Get currently authenticated user"""
  me: User
}
```

**Always provide a `me` query for auth'd users.**

### Search Queries

```graphql
type Query {
  """Search posts by title or content"""
  searchPosts(
    query: String!
    limit: Int = 20
  ): [Post!]!
}
```

## Mutation Design

### Create Operations

```graphql
type Mutation {
  createPost(input: CreatePostInput!): PostPayload!
}

input CreatePostInput {
  title: String!
  content: String!
}

type PostPayload {
  post: Post!
  message: String
}
```

**Patterns:**
- Use input types for grouped arguments
- Return payload type (not just the entity)
- Payload includes entity + optional metadata

### Update Operations

```graphql
type Mutation {
  updatePost(
    id: ID!
    input: UpdatePostInput!
  ): PostPayload!
}

input UpdatePostInput {
  title: String       # All fields optional
  content: String
  status: PostStatus
}
```

**Patterns:**
- ID as separate argument (not in input)
- All input fields optional
- Only update provided fields (partial update)

### Delete Operations

```graphql
type Mutation {
  deletePost(id: ID!): Boolean!
}
```

**Patterns:**
- Return `Boolean!` for success/failure
- Or return deleted entity if needed

### Upsert Operations

```graphql
type Mutation {
  upsertResume(input: ResumeInput!): ResumePayload!
}
```

**Use upsert for:**
- Resources that naturally have only one per user
- "Create or update" semantics

### File Uploads

```graphql
scalar Upload

type Mutation {
  uploadResumePDF(file: Upload!): ResumePayload!
}
```

**Client usage:**
```rescript
let uploadFile = (file) => {
  UploadResumePDFMutation.commitMutation(
    ~variables={file: file},
    ~uploadables=[("file", file)],
    ()
  )
}
```

## Schema Evolution

### Adding Fields

✅ **Safe** - Add optional fields to existing types:

```graphql
type Post {
  id: ID!
  title: String!
  excerpt: String      # ← New optional field
}
```

### Adding Types

✅ **Safe** - Add new types:

```graphql
type Comment {        # ← New type
  id: ID!
  content: String!
}
```

### Adding Arguments

✅ **Safe** - Add optional arguments with defaults:

```graphql
type Query {
  posts(
    status: PostStatus
    limit: Int = 20    # ← New optional arg
  ): [Post!]!
}
```

### Removing Fields

❌ **Breaking** - Don't remove fields:

```graphql
type Post {
  id: ID!
  # title: String!   # ← Don't remove!
}
```

**Instead:**
- Deprecate first
- Remove after grace period

### Deprecating Fields

✅ **Safe** - Mark as deprecated:

```graphql
type Post {
  id: ID!

  """@deprecated Use 'content' instead"""
  body: String @deprecated(reason: "Use 'content' instead")

  content: String!   # New field
}
```

### Renaming Fields

❌ **Breaking** - Don't rename fields directly

**Instead:**
1. Add new field
2. Deprecate old field
3. Remove after grace period

```graphql
type Post {
  body: String @deprecated(reason: "Use 'content' instead")
  content: String!   # Same data, new name
}
```

## Best Practices

### 1. Document Everything

```graphql
"""
A blog post in the system.

Posts can be in draft, published, or archived status.
Only published posts are visible to unauthenticated users.
"""
type Post {
  """Unique identifier for the post"""
  id: ID!

  """
  Post title.

  Must be between 1 and 200 characters.
  """
  title: String!
}
```

### 2. Use Non-Null Judiciously

```graphql
# Good: ID is always present
id: ID!

# Good: Title is required
title: String!

# Good: Email might not be visible
email: String

# Avoid: Forces client to handle errors
author: User!  # What if author is deleted?
```

**Rule of thumb:**
- Use `!` when field is **guaranteed** to exist
- Omit `!` when field might be `null` for valid reasons

### 3. Prefer Granular Mutations

```graphql
# Good: Specific mutations
publishPost(id: ID!): PostPayload!
archivePost(id: ID!): PostPayload!

# Avoid: Generic mutations with enums
changePostStatus(id: ID!, status: PostStatus!): PostPayload!
```

**Benefits:**
- Clearer intent
- Easier to add validation
- Better tracking/logging

### 4. Use Connections for Pagination (Future)

```graphql
type PostConnection {
  edges: [PostEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type PostEdge {
  node: Post!
  cursor: String!
}

type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

type Query {
  posts(
    first: Int
    after: String
    last: Int
    before: String
  ): PostConnection!
}
```

**Use Relay-style connections for:**
- Large lists
- Cursor-based pagination
- Better UX than offset pagination

### 5. Co-locate Fragments

```rescript
// packages/ui/src/components/PostCard.res
module Fragment = %relay(`
  fragment PostCard_post on Post {
    id
    title
    excerpt
    author {
      name
    }
    createdAt
  }
`)

@react.component
let make = (~post) => {
  let post = Fragment.use(post)
  // Component has exactly the data it needs
}
```

**Benefits:**
- Components define their own data needs
- Easy to refactor
- No over-fetching

### 6. Handle Errors Properly

```graphql
# In schema, define error types (future)
type Error {
  message: String!
  code: String!
  field: String
}

type PostPayload {
  post: Post
  errors: [Error!]
}

# Or use unions (future)
union CreatePostResult = Post | ValidationError | NotFoundError
```

### 7. Version Your Schema

```graphql
# In schema file header
# Version: 1.0.0
# Last updated: 2025-11-17
# Breaking changes: See CHANGELOG.md
```

**Track changes in CHANGELOG.md:**
```markdown
## [1.1.0] - 2025-12-01
### Added
- `excerpt` field to `Post` type
- `searchPosts` query

### Deprecated
- `Post.body` (use `Post.content` instead)
```

## Related Documentation

- [Architecture Guide](./ARCHITECTURE.md) - System architecture
- [Database Schema](./DATABASE.md) - Database design
- [Development Guide](./DEVELOPMENT.md) - Development workflow
- [ADR-001: GraphQL over REST](./adr/001-graphql-over-rest.md) - Why GraphQL

---

**Schema Location:** `apps/api/schema.graphql`
**Generated Types:** `packages/graphql-schema/src/Generated.res`
