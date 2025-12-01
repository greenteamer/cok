# Design Document: Permission-Based Authorization System

## Architecture Decisions

### ADR-001: Centralized Authorization Logic

**Decision:** Implement all authorization logic in `@cok/auth` package, not inline in GraphQL resolvers.

**Context:**
- 6 mutations need protection initially (likely to grow)
- Authorization rules may change frequently
- Multiple clients (TypeScript API, future mobile API) need consistent authorization
- Current approach has scattered `requireAdmin` calls with no clear authorization model

**Options Considered:**

1. **Inline Guards (Rejected)**
   ```typescript
   // In each resolver
   if (!ctx.user || ctx.user.role !== 'ADMIN') {
     throw new Error("Admin required");
   }
   ```
   - ❌ Logic scattered across many files
   - ❌ Hard to audit "who can do what"
   - ❌ Difficult to change authorization rules
   - ❌ No reusability across different API layers

2. **Decorator Pattern (Rejected)**
   ```typescript
   @RequireAdmin()
   @RequireOwnership()
   mutatePost(args, ctx) { ... }
   ```
   - ❌ Limited TypeScript decorator support
   - ❌ No ReScript equivalent
   - ❌ Less explicit than function calls
   - ❌ Harder to test

3. **Centralized Permission System (Chosen)**
   ```typescript
   const authResult = Auth.Permissions.authorize(
     ctx.user,
     ["post", "update"],
     { ownerId: post.author_id }
   );
   ```
   - ✅ Single source of truth
   - ✅ Easy to audit and change
   - ✅ Works from TypeScript and ReScript
   - ✅ Testable in isolation
   - ✅ Consistent across all API layers

**Consequences:**
- Authorization logic separated from business logic (good)
- Resolvers become slightly more verbose (acceptable trade-off)
- Auth package becomes critical dependency (already was)
- Changes to authorization don't require resolver changes (major win)

---

### ADR-002: Polymorphic Variants for Type Safety

**Decision:** Use ReScript polymorphic variants for permission types, not strings or enums.

**Context:**
- Need type-safe way to represent permissions
- Must work across ReScript and TypeScript
- Want compile-time validation of permission combinations
- Need extensibility for future resources/actions

**Options Considered:**

1. **String Literals (Rejected)**
   ```typescript
   authorize(user, "posts:update")
   ```
   - ❌ Typos not caught at compile time
   - ❌ No exhaustive checking
   - ❌ Harder to refactor
   - ✅ Simple, familiar

2. **TypeScript Enums (Rejected)**
   ```typescript
   enum Resource { Post, User }
   enum Action { Create, Update, Delete }
   authorize(user, [Resource.Post, Action.Update])
   ```
   - ❌ Doesn't work well in ReScript
   - ❌ Not structural typing
   - ❌ More boilerplate
   - ✅ Type-safe

3. **Polymorphic Variants (Chosen)**
   ```rescript
   type resourceType = [#post | #user]
   type action = [#create | #update | #delete]
   type permission = (resourceType, action)

   authorize(user, (#post, #update))
   ```
   - ✅ Compile-time checking in ReScript
   - ✅ Exports to TypeScript as union types
   - ✅ Exhaustive pattern matching
   - ✅ No parametric polymorphism issues
   - ✅ Extensible (add variants without breaking)
   - ✅ Zero runtime overhead

**TypeScript Mapping:**
```typescript
// Auto-generated from ReScript
type ResourceType = "post" | "user";
type Action = "create" | "update" | "delete";
type Permission = [ResourceType, Action];

authorize(user, ["post", "update"])
```

**Consequences:**
- ReScript developers get full type safety
- TypeScript developers get union types (still type-safe)
- Adding new resources/actions is compile-safe
- Pattern matching ensures all permissions are handled

---

### ADR-003: Permission Model - Tuple vs String

**Decision:** Use tuple `(resourceType, action)` instead of string `"resource:action"`.

**Context:**
- Need to represent permissions like "post:update" or "user:delete"
- Must be type-safe and compile-checked
- Should be easy to pattern match in ReScript

**Options Considered:**

1. **String Format (Rejected)**
   ```rescript
   type permission = string  // "post:update"
   authorize(user, "post:update")
   ```
   - ❌ No type checking
   - ❌ Pattern matching requires string parsing
   - ❌ Easy to typo
   - ✅ Familiar from other systems (e.g., AWS IAM)

2. **Tuple Format (Chosen)**
   ```rescript
   type permission = (resourceType, action)
   authorize(user, (#post, #update))
   ```
   - ✅ Type-safe components
   - ✅ Natural pattern matching
   - ✅ No parsing needed
   - ✅ Compiler catches errors
   - ✅ Exports cleanly to TypeScript arrays

**Pattern Matching Example:**
```rescript
let (resourceType, action) = permission

switch (resourceType, action, resource) {
| (#user, #create, _) => // Admin only
| (#post, #update, Some({ownerId})) => // Owner or admin
| (#post, #delete, None) => // Error: need resource context
}
```

**Consequences:**
- More verbose than strings in TypeScript (`["post", "update"]` vs `"post:update"`)
- Better type safety outweighs verbosity
- ReScript code is very clean with pattern matching

---

### ADR-004: ABAC Scope - Ownership Only

**Decision:** Implement simple ABAC with role + ownership checks only. No status, time-based, or tag-based rules initially.

**Context:**
- Need to check if user owns a resource (post author can update own posts)
- Want extensibility for future attribute checks
- Must keep initial implementation simple

**Implementation:**
```rescript
type resourceContext = {
  resourceType: resourceType,
  ownerId: string,
}

// Usage
authorize(user, (#post, #update), Some({
  resourceType: #post,
  ownerId: post.author_id
}))
```

**Extensibility Path:**
```rescript
// Future: Add more attributes
type resourceContext = {
  resourceType: resourceType,
  ownerId: string,
  status: option<string>,        // "draft", "published"
  createdAt: option<Js.Date.t>,  // Time-based rules
  tags: option<array<string>>,   // Tag-based access
}
```

**Consequences:**
- Simple to implement and understand
- Easy to extend later without breaking changes
- Covers 90% of current authorization needs
- Keeps `authorize()` function signature stable

---

### ADR-005: Resource Context - Lazy Fetch

**Decision:** GraphQL resolvers fetch resource data for ownership checks, not `authorize()` function.

**Context:**
- Ownership checks need resource data (e.g., post.author_id)
- `authorize()` could fetch resource itself or accept resource data
- Want to keep auth package decoupled from database

**Options Considered:**

1. **Eager Fetch in authorize() (Rejected)**
   ```rescript
   let authorize = (user, permission, database, resourceId) => {
     // authorize() fetches resource from DB
     let resource = database.query(...)
     // Check ownership
   }
   ```
   - ❌ Auth package depends on database
   - ❌ Harder to test (need DB)
   - ❌ Less flexible (what if resource already fetched?)
   - ✅ Cleaner resolver code

2. **Lazy Fetch in Resolver (Chosen)**
   ```typescript
   // Resolver fetches resource
   const posts = await db.query("SELECT author_id FROM posts WHERE id = ?", [id]);

   // Pass ownership data to authorize
   const authResult = Auth.Permissions.authorize(
     ctx.user,
     ["post", "update"],
     { resourceType: "post", ownerId: posts[0].author_id }
   );
   ```
   - ✅ Auth package stays pure (no DB dependency)
   - ✅ Easy to test `authorize()` in isolation
   - ✅ Flexible (can fetch resource once for multiple checks)
   - ✅ Explicit in resolver code
   - ❌ Slightly more verbose

**Consequences:**
- Resolvers have extra query for ownership checks (performance cost)
- Auth package testable without database (testing win)
- Can optimize later with resource caching if needed

---

### ADR-006: Error Handling - Throw vs Return

**Decision:** Throw errors from resolvers after authorization fails, don't return error objects.

**Context:**
- GraphQL mutations need to handle authorization failures
- Could throw exceptions or return error objects
- Must match existing patterns in codebase

**Options Considered:**

1. **Return Error Objects (Rejected)**
   ```typescript
   const result = await mutatePost(args);
   if (result.error) {
     return { success: false, error: result.error };
   }
   ```
   - ❌ Requires schema changes (add error types)
   - ❌ Different from existing `loginAdmin` pattern
   - ✅ More explicit error handling

2. **Throw Errors (Chosen)**
   ```typescript
   if (authResult.TAG === "Error") {
     throw new Error(formatAuthError(authResult._0));
   }
   ```
   - ✅ Matches existing `loginAdmin` pattern
   - ✅ GraphQL Yoga converts to proper error responses
   - ✅ No schema changes needed
   - ✅ Standard GraphQL practice
   - ✅ Simpler implementation

**Error Message Strategy:**
```typescript
function formatAuthError(error: Auth.authError): string {
  switch (error) {
    case "InvalidCredentials":
      return "Authentication required";
    case "InsufficientPermissions":
      return "Access denied: Insufficient permissions";
    default:
      return "Access denied";
  }
}
```

**Consequences:**
- Error messages intentionally generic (don't leak sensitive info)
- Clear enough for debugging legitimate issues
- Can add GraphQL error codes later if needed

---

### ADR-007: TypeScript Interop Strategy

**Decision:** Use `@genType` for automatic TypeScript bindings, manual exports in `index.ts`.

**Context:**
- ReScript auth code must be callable from TypeScript GraphQL resolvers
- Need TypeScript types for `authorize()`, `resourceContext`, `permission`
- Want seamless developer experience

**Implementation:**

**ReScript Side:**
```rescript
@genType
type resourceContext = {
  resourceType: resourceType,
  ownerId: string,
}

@genType
let authorize = (user, ~permission, ~resource=?, ()) => {
  // ...
}
```

**TypeScript Side (Generated):**
```typescript
// Auto-generated: Auth_Permissions.res.gen.ts
export type resourceContext = {
  resourceType: "post" | "user";
  ownerId: string;
};

export const authorize: (
  user: Auth.user | null,
  permission: [resourceType, action],
  resource?: resourceContext
) => Auth.authResult<Auth.user>;
```

**Manual Exports (index.ts):**
```typescript
export { authorize, requiresResourceContext } from './src/Auth_Permissions.res.js';
export type { ResourceContext } from './src/Auth_Permissions.res.gen';
```

**Consequences:**
- TypeScript developers get full type safety
- No manual type definition maintenance
- ReScript types are source of truth
- Breaking changes in ReScript surface as TypeScript compile errors

---

## Implementation Notes

### ReScript Pattern Matching

The `authorize()` function uses exhaustive pattern matching to ensure all permission combinations are handled:

```rescript
let authorize = (user, ~permission, ~resource=?, ()) => {
  let (resourceType, action) = permission

  let authenticatedUser = switch user {
  | None => return Error(InvalidCredentials)
  | Some(u) => u
  }

  switch (resourceType, action, resource) {
  // User mutations: Admin only
  | (#user, #create | #update | #delete, _) =>
      if isAdmin(authenticatedUser) {
        Ok(authenticatedUser)
      } else {
        Error(InsufficientPermissions)
      }

  // Post create: Any authenticated user
  | (#post, #create, _) =>
      Ok(authenticatedUser)

  // Post update/delete: Author or Admin
  | (#post, #update | #delete, Some({ownerId})) =>
      if canModify(authenticatedUser, ownerId) {
        Ok(authenticatedUser)
      } else {
        Error(InsufficientPermissions)
      }

  // Post update/delete without resource context = error
  | (#post, #update | #delete, None) =>
      Error(InsufficientPermissions)
  }
}
```

**Key Features:**
- Exhaustive checking (compiler ensures all cases covered)
- Early return for unauthenticated users
- Combined pattern matching on resource + action + context
- Uses existing helpers (`isAdmin`, `canModify`)

### Performance Considerations

**Authorization Check:** O(1) - Simple pattern matching and boolean checks

**Ownership Queries:** O(1) - Indexed primary key lookups
```sql
SELECT author_id FROM posts WHERE id = ? -- Using primary key index
```

**Trade-off:** Extra query for ownership checks
- Impact: ~1-2ms per mutation (negligible)
- Alternative: Leak post existence to unauthorized users (security risk)
- Decision: Security over micro-optimization

### Testing Strategy

**Unit Tests (ReScript):**
```rescript
// Test authorize() in isolation
let testAdminCanCreateUser = () => {
  let admin = {...mockUser, role: Admin}
  let result = authorize(Some(admin), (#user, #create), ())
  assert(result == Ok(admin))
}

let testUserCannotCreateUser = () => {
  let user = {...mockUser, role: User}
  let result = authorize(Some(user), (#user, #create), ())
  assert(result == Error(InsufficientPermissions))
}
```

**Integration Tests (GraphQL):**
```graphql
# Test via GraphQL playground
mutation {
  createUser(input: { email: "test@example.com", ... }) {
    id
  }
}
# With different auth scenarios
```

### Migration Path

**Phase 1: Add Authorization (This Change)**
- Implement `authorize()` function
- Add guards to 6 mutations
- All queries remain public

**Phase 2: Query Authorization (Future)**
```rescript
type action = [#create | #update | #delete | #read]  // Add #read

// Protect sensitive queries
authorize(user, (#user, #read))  // Read user list
```

**Phase 3: Fine-Grained Permissions (Future)**
```rescript
type action = [
  | #create | #update | #delete | #read
  | #publish | #unpublish  // Post publishing
  | #archive | #restore    // Soft delete
]

// Example: Only admins can publish
| (#post, #publish, _) => requireAdmin(user)
```

## Risks and Mitigations

### Risk 1: Performance Impact from Extra Queries

**Risk:** Ownership checks add DB query for update/delete mutations

**Mitigation:**
- Queries use indexed primary keys (fast)
- Can add caching layer later if needed
- Monitor query performance in production

**Likelihood:** Low | **Impact:** Low

### Risk 2: Authorization Bypass Bugs

**Risk:** Logic errors in `authorize()` could allow unauthorized access

**Mitigation:**
- Exhaustive pattern matching (compiler checks all cases)
- Comprehensive manual testing
- Code review before deployment
- Use existing helpers (`isAdmin`, `canModify`) that are already tested

**Likelihood:** Low | **Impact:** High

### Risk 3: TypeScript Type Mismatches

**Risk:** Generated TypeScript types might not match ReScript types

**Mitigation:**
- Use `@genType` for automatic bindings
- Compile-time checking in TypeScript
- Manual testing of TypeScript API

**Likelihood:** Very Low | **Impact:** Medium

### Risk 4: Error Message Leakage

**Risk:** Error messages might leak sensitive information

**Mitigation:**
- Generic error messages ("Access denied", not "User X doesn't own post Y")
- Check authentication BEFORE checking resource existence
- Security review of all error messages

**Likelihood:** Low | **Impact:** Medium

## Future Enhancements

### Phase 2: Query Protection

```rescript
// Protect sensitive queries
authorize(user, (#user, #read))  // Admin-only user list
authorize(user, (#profile, #read), Some({ownerId}))  // Own profile
```

### Phase 3: Audit Logging

```rescript
let authorize = (user, ~permission, ~resource=?, ~auditLog=false, ()) => {
  if auditLog {
    logAuthAttempt(user, permission, resource, timestamp())
  }
  // ... authorization logic
}
```

### Phase 4: Permission Groups

```rescript
type permissionGroup = [#admin | #editor | #contributor | #viewer]

type userWithGroups = {
  ...user,
  groups: array<permissionGroup>,
}

let hasGroup = (user, group) => Array.includes(user.groups, group)
```

### Phase 5: Advanced ABAC

```rescript
type resourceContext = {
  ownerId: string,
  status: option<string>,        // "draft", "published", "archived"
  visibility: option<string>,    // "public", "private", "unlisted"
  tags: option<array<string>>,   // Tag-based access
  createdAt: option<Js.Date.t>,  // Time-based rules
}

// Example: Only publish posts in draft status
| (#post, #publish, Some({status: Some("draft")})) => Ok(user)
| (#post, #publish, Some({status: _})) => Error(InvalidState)
```

## Success Metrics

- [ ] All 6 mutations protected with authorization guards
- [ ] Zero unauthorized access in manual testing
- [ ] Error messages are clear and secure
- [ ] TypeScript types generated correctly
- [ ] ReScript compilation passes
- [ ] OpenSpec validation passes (`--strict` mode)
- [ ] Performance impact < 5ms per mutation
