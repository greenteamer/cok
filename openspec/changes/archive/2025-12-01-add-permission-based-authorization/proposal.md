# Proposal: Add Permission-Based Authorization

## Why

The CoreOfKeen GraphQL API has a **critical security vulnerability**: all create/update/delete mutations for Users and Posts are completely unprotected. Any unauthenticated client can create, update, or delete user accounts and blog posts without authorization checks.

**Impact:**
- **Data Integrity:** Unauthorized users can corrupt or delete all application data
- **Account Security:** Anyone can delete user accounts or escalate privileges
- **Content Control:** Unauthorized users can publish, edit, or delete posts
- **Compliance:** No audit trail for who performed what actions

While bearer token authentication infrastructure exists (`@cok/auth` package with JWT validation), **no mutations actually check permissions** before executing database operations.

**Affected Mutations (6 total):**
- `createUser`, `updateUser`, `deleteUser` - apps/api/src/schema/types/User.ts
- `createPost`, `updatePost`, `deletePost` - apps/api/src/schema/types/Post.ts

This must be addressed before production deployment.

## What Changes

Implement a **centralized, permission-based authorization system** in the `@cok/auth` package using ReScript polymorphic variants for type-safe, maintainable access control.

### Architecture Overview

**Key Principles:**
1. **Centralized Logic:** All authorization rules in `@cok/auth` (single source of truth)
2. **Type Safety:** Polymorphic variants for compile-time permission checking
3. **Simple ABAC:** Role-based + ownership checks (extensible for future attributes)
4. **Clean API:** Single `authorize()` function for all resolvers

**Permission Model:**
```rescript
type action = [#create | #update | #delete]
type resourceType = [#post | #user]
type permission = (resourceType, action)

// Authorization function
authorize(ctx.user, ["user", "create"])
authorize(ctx.user, ["post", "update"], { ownerId: "..." })
```

### Authorization Rules

**User Mutations (Admin Only):**
- `createUser` → ADMIN role required
- `updateUser` → ADMIN role required
- `deleteUser` → ADMIN role required

**Post Mutations:**
- `createPost` → Any authenticated user
- `updatePost` → Post author OR ADMIN role
- `deletePost` → Post author OR ADMIN role

**Query Operations:**
- All queries (`posts`, `users`, `post`, `user`, etc.) → Public (no authentication required)

### Benefits Over Alternatives

**Why Centralized vs Inline Guards:**
- ✅ Single source of truth for "who can do what"
- ✅ Easy to audit permissions across entire system
- ✅ Changes to authorization logic don't require touching resolver files
- ✅ Testable in isolation without GraphQL server
- ✅ TypeScript and ReScript resolvers share same authorization rules

**Why Polymorphic Variants vs Strings:**
- ✅ Compile-time checking prevents typos (`["post", "craete"]` → compile error)
- ✅ Exhaustive pattern matching ensures all permissions handled
- ✅ No runtime overhead (compiled to constants)
- ✅ Extensible without breaking existing code

**Why Permission-Based vs Role-Based:**
- ✅ More granular control (can add `#read`, `#publish` actions later)
- ✅ Supports ABAC (ownership checks) in same system
- ✅ Easier to add new resources (`#comment`, `#project`) without changing role definitions

## Impact Assessment

### Breaking Changes

**✅ BREAKING:** Write operations (mutations) now require authentication

**Affected Systems:**
- Unauthenticated API clients will receive `"Authentication required"` errors
- Non-admin users cannot create/update/delete user accounts
- Non-owner users cannot update/delete posts they didn't create

**NOT Affected:**
- ✅ All query operations remain public (anonymous users can read posts/users)
- ✅ Public blog website continues to work without authentication
- ✅ Authenticated admin app already includes bearer tokens (no changes needed)

### Migration Strategy

**No Data Migration Required:**
- No database schema changes
- No changes to existing JWT token format
- No changes to user roles or permissions structure

**Rollback Plan:**
- Simple git revert if issues discovered
- No data cleanup needed (authorization is stateless)

**Deployment Considerations:**
- Deploy during low-traffic period (mutations will start failing immediately)
- Ensure admin app is deployed with authentication before API changes
- Monitor error rates for unexpected authorization failures

## Implementation Scope

### New Capabilities (3 specs)

1. **authorization-system** (NEW SPEC)
   - Permission type system with polymorphic variants
   - `authorize()` function contract and behavior
   - Resource context for ABAC ownership checks
   - Error handling (InvalidCredentials, InsufficientPermissions)

2. **users-graphql-api** (NEW SPEC)
   - User GraphQL type, queries, and mutations
   - Authorization requirements for user mutations
   - Admin-only enforcement

3. **posts-graphql-api** (MODIFIED SPEC)
   - Authorization requirements for post mutations
   - Create requires authentication (any role)
   - Update/delete require author or admin

### Code Changes

**Auth Package (`@cok/auth`):**
- Add permission types to `Auth_Types.res`
- Implement `authorize()` in `Auth_Permissions.res`
- Export TypeScript bindings in `index.ts`

**GraphQL API (`apps/api`):**
- Add authorization guards to 6 mutation resolvers
- Create `authErrors.ts` helper for error formatting
- No schema changes required

### Testing Strategy

**Manual GraphQL Testing:**
- Test all 6 mutations with 4 scenarios each (no auth, USER role, ADMIN role, owner)
- Verify error messages are clear and don't leak sensitive information
- Confirm queries remain public (no auth required)

**Validation:**
- ReScript compilation ensures type safety
- OpenSpec validation (`--strict` mode)
- Resolver integration testing with GraphQL Playground

## Future Extensibility

This architecture is designed for future enhancements:

**Additional Resources:**
```rescript
type resourceType = [#post | #user | #comment | #project | #file]
```

**Additional Actions:**
```rescript
type action = [#create | #update | #delete | #publish | #archive | #share | #read]
```

**More ABAC Attributes:**
```rescript
type resourceContext = {
  ownerId: string,
  status: option<string>,        // "draft" vs "published"
  createdAt: option<Js.Date.t>,  // Time-based rules
  tags: option<array<string>>,   // Tag-based access
}
```

**Permission Groups/Roles:**
```rescript
type permissionGroup = [#admin | #editor | #viewer | #contributor]
```

## Timeline

**Estimated Effort:** 6-9 hours total

- Spec work: 2-3 hours
- Auth package implementation: 2-3 hours
- Resolver updates: 1-2 hours
- Testing: 1 hour

**Recommended Approach:**
1. Complete spec work and get approval
2. Implement auth package changes
3. Update resolvers
4. Comprehensive manual testing
5. Deploy to staging for integration testing
6. Deploy to production

## Approval Checklist

Before proceeding with implementation:

- [ ] Authorization rules match business requirements
- [ ] Breaking changes are acceptable for current phase
- [ ] Timeline aligns with project roadmap
- [ ] Specs reviewed and approved
- [ ] Design decisions documented in design.md

## References

- **Existing Auth Code:** `packages/auth/src/Auth_Permissions.res`
- **GraphQL Context:** `apps/api/src/schema/context.ts`
- **User Mutations:** `apps/api/src/schema/types/User.ts:174-370`
- **Post Mutations:** `apps/api/src/schema/types/Post.ts:342-539`
- **Database Schema:** `apps/api/src/db/migrations/001_initial_schema.sql`
