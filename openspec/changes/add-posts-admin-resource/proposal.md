# Proposal: Add Posts Admin Resource

**Change ID:** add-posts-admin-resource
**Status:** Draft
**Created:** 2025-12-01
**Author:** Claude Code

## Summary

Add a complete CRUD interface for managing posts in the React Admin application, following the same patterns established by the existing users resource.

## Background

The GraphQL API already includes full CRUD operations for posts (`posts-data-model` and `posts-graphql-api` specs). The admin application (`admin-application` spec) currently only supports user management. To enable content management, we need to add a posts resource to the admin interface.

## Motivation

- Enable administrators to create, edit, and delete blog posts through the admin UI
- Provide a user-friendly interface for managing post content, metadata, and publication status
- Follow the established patterns in the admin app (users resource) for consistency
- Leverage existing GraphQL API operations without backend changes

## Proposed Solution

Add a posts resource to the admin application with:

1. **List View**: Display all posts with filtering, sorting, and pagination
2. **Show View**: Display full post details including relationships (author)
3. **Edit View**: Form for updating existing posts
4. **Create View**: Form for creating new posts
5. **GraphQL Operations**: Define typed queries and mutations for posts
6. **Type Safety**: Use GraphQL Code Generator for compile-time type safety

The implementation will mirror the structure of the existing users resource:
- `apps/admin/src/resources/posts/` - React Admin components
- `apps/admin/src/graphql/queries/posts.ts` - GraphQL queries
- `apps/admin/src/graphql/mutations/posts.ts` - GraphQL mutations

## Scope

**In Scope:**
- Posts list, show, edit, and create components
- GraphQL queries and mutations for posts
- Type generation for posts operations
- Registration of posts resource in App.tsx

**Out of Scope:**
- Backend API changes (already implemented)
- Advanced features (rich text editor, image upload, preview)
- Post scheduling or workflow features
- Bulk operations

## Dependencies

- Requires posts GraphQL API to be deployed and available
- Depends on `posts-graphql-api` and `posts-data-model` specs
- Uses existing admin app infrastructure (`admin-application` spec)

## Risks and Mitigations

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Posts API not deployed | High | Low | Verify API availability before implementation |
| Type generation conflicts | Medium | Low | Run codegen after adding operations |
| Inconsistent UX patterns | Medium | Low | Follow users resource patterns exactly |

## Success Criteria

- [ ] Admin users can view a paginated list of posts
- [ ] Admin users can create new posts with all required fields
- [ ] Admin users can edit existing posts
- [ ] Admin users can delete posts
- [ ] All operations use type-safe GraphQL operations
- [ ] UI follows React Admin and Material-UI conventions
- [ ] Build and type-check pass without errors

## Related Changes

- Archived change: `add-posts-graphql-resource` (created posts API)
- Specs: `posts-data-model`, `posts-graphql-api`, `admin-application`

## Open Questions

None - the implementation path is clear based on existing users resource patterns.
