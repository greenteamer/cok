# Proposal: Add Posts GraphQL Resource

## Overview

Add a Posts entity to the GraphQL API to support blog/content management functionality. Posts will have a relationship with Users (author), include rich content fields, and provide SEO optimization capabilities.

## Why

The CoreOfKeen portfolio application currently only supports user management. To function as a complete portfolio and content management system, it needs the ability to create, manage, and display blog posts or articles. This is a core feature for showcasing work, sharing knowledge, and building an online presence.

## Motivation

The CoreOfKeen portfolio application needs a way to manage and display blog posts or articles. This change introduces:

- **Content authoring**: Users can create and manage written content
- **SEO optimization**: Posts include metadata for search engine optimization
- **URL-friendly structure**: Slug-based routing for clean URLs
- **Publishing workflow**: Draft and published states with timestamp tracking
- **Content organization**: Tags/categories for filtering and discovery

## Scope

This change introduces:

1. **Database schema**: New `posts` table with foreign key to `users`
2. **GraphQL types**: Post object type, input types, and connection types
3. **GraphQL operations**: Queries and mutations for full CRUD operations
4. **SEO metadata**: Fields for title, description, keywords, OG tags

This change does NOT include:

- Admin UI integration (will be added in a future change)
- Public web client post display (out of scope)
- Comments or reactions on posts (future feature)
- Rich text editor (admin UI concern)
- Image upload/management (future feature)

## Success Criteria

- [x] Posts table created in database with proper indexes
- [x] GraphQL schema includes Post type and operations
- [x] Can create, read, update, delete posts via GraphQL
- [x] Posts include author relationship to users
- [x] Posts support published/draft status
- [x] Posts include SEO metadata fields
- [x] Schema validates with `openspec validate --strict`
- [x] Can query posts with filtering and pagination

## Dependencies

- Requires existing `users` table and User GraphQL type
- Requires database migration system
- Requires Pothos schema builder setup

## Related Specs

- `database-foundation`: Database schema changes
- `graphql-schema`: GraphQL type definitions and patterns
- `graphql-server`: Resolver implementation patterns

## Timeline

Estimated: 4-6 hours of development work
