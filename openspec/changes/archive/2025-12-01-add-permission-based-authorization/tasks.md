# Implementation Tasks

## Phase 1: Auth Package - Permission Types

### Task 1.1: Add Permission Types to Auth_Types.res

**File:** `packages/auth/src/Auth_Types.res`

**Changes:**
```rescript
// Add after existing types
type action = [#create | #update | #delete]
type resourceType = [#post | #user]
type permission = (resourceType, action)

@genType
type resourceContext = {
  resourceType: resourceType,
  ownerId: string,
}
```

**Validation:**
- [ ] ReScript compiles without errors
- [ ] Types are exported with `@genType`

### Task 1.2: Implement authorize() Function in Auth_Permissions.res

**File:** `packages/auth/src/Auth_Permissions.res`

**Changes:**
```rescript
// Add new authorize function
@genType
let authorize = (
  user: option<user>,
  ~permission: permission,
  ~resource: option<resourceContext>=?,
  ()
): authResult<user> => {
  let (resourceType, action) = permission

  // Require authentication for all mutations
  let authenticatedUser = switch user {
  | None => return Error(InvalidCredentials)
  | Some(u) => u
  }

  // Authorization rules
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

// Optional helper function
@genType
let requiresResourceContext = (permission: permission): bool => {
  let (resourceType, action) = permission
  switch (resourceType, action) {
  | (#post, #update | #delete) => true
  | _ => false
  }
}
```

**Dependencies:**
- Uses existing `isAdmin()` and `canModify()` helpers

**Validation:**
- [ ] ReScript compiles without errors
- [ ] Pattern matching is exhaustive (no warnings)
- [ ] `@genType` annotations present

### Task 1.3: Update TypeScript Exports

**File:** `packages/auth/index.ts`

**Changes:**
```typescript
// Add new exports
export { authorize, requiresResourceContext } from './src/Auth_Permissions.res.js';
export type { ResourceContext } from './src/Auth_Permissions.res.gen';
```

**Validation:**
- [ ] TypeScript compiles without errors
- [ ] Types are exported correctly

### Task 1.4: Build Auth Package

**Commands:**
```bash
cd packages/auth
pnpm res:build
```

**Validation:**
- [ ] Build succeeds
- [ ] `.res.js` files generated in `src/`
- [ ] `.res.gen.ts` type files generated
- [ ] No TypeScript errors

---

## Phase 2: GraphQL API - Resolver Guards

### Task 2.1: Create Auth Error Formatter

**File:** `apps/api/src/utils/authErrors.ts` (NEW)

**Content:**
```typescript
import * as Auth from '@cok/auth';

export function formatAuthError(error: Auth.authError): string {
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

**Validation:**
- [ ] File created
- [ ] TypeScript compiles
- [ ] Import from `@cok/auth` works

### Task 2.2: Add Guards to createUser Mutation

**File:** `apps/api/src/schema/types/User.ts`

**Location:** Around line 248 (in createUser resolver)

**Changes:**
```typescript
import * as Auth from '@cok/auth';
import { formatAuthError } from '../../utils/authErrors.js';

// At start of createUser resolver, before any logic:
const authResult = Auth.Permissions.authorize(
  ctx.user,
  ["user", "create"]
);

if (authResult.TAG === "Error") {
  throw new Error(formatAuthError(authResult._0));
}
```

**Validation:**
- [ ] Code added at resolver start
- [ ] Imports correct
- [ ] No TypeScript errors

### Task 2.3: Add Guards to updateUser Mutation

**File:** `apps/api/src/schema/types/User.ts`

**Location:** Around line 297 (in updateUser resolver)

**Changes:**
```typescript
// At start of updateUser resolver:
const authResult = Auth.Permissions.authorize(
  ctx.user,
  ["user", "update"]
);

if (authResult.TAG === "Error") {
  throw new Error(formatAuthError(authResult._0));
}
```

**Validation:**
- [ ] Code added
- [ ] No TypeScript errors

### Task 2.4: Add Guards to deleteUser Mutation

**File:** `apps/api/src/schema/types/User.ts`

**Location:** Around line 355 (in deleteUser resolver)

**Changes:**
```typescript
// At start of deleteUser resolver:
const authResult = Auth.Permissions.authorize(
  ctx.user,
  ["user", "delete"]
);

if (authResult.TAG === "Error") {
  throw new Error(formatAuthError(authResult._0));
}
```

**Validation:**
- [ ] Code added
- [ ] No TypeScript errors

### Task 2.5: Add Guards to createPost Mutation

**File:** `apps/api/src/schema/types/Post.ts`

**Location:** Around line 350 (in createPost resolver)

**Changes:**
```typescript
import * as Auth from '@cok/auth';
import { formatAuthError } from '../../utils/authErrors.js';

// At start of createPost resolver:
const authResult = Auth.Permissions.authorize(
  ctx.user,
  ["post", "create"]
);

if (authResult.TAG === "Error") {
  throw new Error(formatAuthError(authResult._0));
}
```

**Validation:**
- [ ] Code added
- [ ] Imports correct
- [ ] No TypeScript errors

### Task 2.6: Add Guards to updatePost Mutation

**File:** `apps/api/src/schema/types/Post.ts`

**Location:** Around line 425 (in updatePost resolver)

**Changes:**
```typescript
// After arg validation, before any updates:

// 1. Fetch post for ownership check
const posts = await Effect.runPromise(
  ctx.database.query<PostRow>(
    "SELECT author_id FROM posts WHERE id = ?",
    [args.id]
  )
);

if (posts.length === 0) {
  throw new Error("Post not found");
}

// 2. Authorize with resource context
const authResult = Auth.Permissions.authorize(
  ctx.user,
  ["post", "update"],
  {
    resourceType: "post",
    ownerId: posts[0].author_id
  }
);

if (authResult.TAG === "Error") {
  throw new Error(formatAuthError(authResult._0));
}

// 3. Continue with existing update logic...
```

**Validation:**
- [ ] Code added before update logic
- [ ] Resource fetched for ownership check
- [ ] No TypeScript errors

### Task 2.7: Add Guards to deletePost Mutation

**File:** `apps/api/src/schema/types/Post.ts`

**Location:** Around line 524 (in deletePost resolver)

**Changes:**
```typescript
// Before delete logic:

// 1. Fetch post for ownership check
const posts = await Effect.runPromise(
  ctx.database.query<PostRow>(
    "SELECT author_id FROM posts WHERE id = ?",
    [args.id]
  )
);

if (posts.length === 0) {
  throw new Error("Post not found");
}

// 2. Authorize with resource context
const authResult = Auth.Permissions.authorize(
  ctx.user,
  ["post", "delete"],
  {
    resourceType: "post",
    ownerId: posts[0].author_id
  }
);

if (authResult.TAG === "Error") {
  throw new Error(formatAuthError(authResult._0));
}

// 3. Continue with existing delete logic...
```

**Validation:**
- [ ] Code added before delete logic
- [ ] Resource fetched for ownership check
- [ ] No TypeScript errors

---

## Phase 3: Build and Compile

### Task 3.1: Build All ReScript Packages

**Commands:**
```bash
cd /Users/alex/dev/ai/cok-monorepo
pnpm res:build
```

**Validation:**
- [ ] `@cok/auth` builds successfully
- [ ] All other ReScript packages build
- [ ] No compilation errors

### Task 3.2: Build TypeScript (if needed)

**Commands:**
```bash
pnpm build  # Or pnpm tsc if applicable
```

**Validation:**
- [ ] TypeScript compilation succeeds
- [ ] No type errors in User.ts or Post.ts

### Task 3.3: Start API Dev Server

**Commands:**
```bash
cd apps/api
pnpm dev
```

**Validation:**
- [ ] Server starts without errors
- [ ] GraphQL endpoint available
- [ ] No runtime errors on startup

---

## Phase 4: Manual Testing

### Task 4.1: Test User Mutations - Unauthenticated

**Test Case:** Unauthenticated createUser

**GraphQL:**
```graphql
mutation {
  createUser(input: {
    name: "Test User"
    email: "test@example.com"
    password: "password123"
    role: USER
  }) {
    id
    name
  }
}
```

**Headers:** None (no Authorization header)

**Expected Result:**
- ❌ Error: "Authentication required"

**Validation:**
- [ ] Returns error (not success)
- [ ] Error message is "Authentication required"
- [ ] No user created in database

### Task 4.2: Test User Mutations - Non-Admin

**Setup:** Login as USER role, get token

**Test Case:** USER role createUser

**Headers:**
```
Authorization: Bearer <user-token>
```

**Expected Result:**
- ❌ Error: "Access denied: Insufficient permissions"

**Validation:**
- [ ] Returns error
- [ ] Error message mentions insufficient permissions
- [ ] No user created

### Task 4.3: Test User Mutations - Admin Success

**Setup:** Login as ADMIN role, get token

**Test Cases:**
- createUser (with admin token) → ✅ Success
- updateUser (with admin token) → ✅ Success
- deleteUser (with admin token) → ✅ Success

**Validation:**
- [ ] All 3 mutations succeed
- [ ] Database changes persist

### Task 4.4: Test Post Create - Unauthenticated

**Test Case:** Unauthenticated createPost

**GraphQL:**
```graphql
mutation {
  createPost(input: {
    title: "Test Post"
    slug: "test-post"
    content: "Test content"
    status: DRAFT
  }) {
    id
    title
  }
}
```

**Headers:** None

**Expected Result:**
- ❌ Error: "Authentication required"

**Validation:**
- [ ] Returns error
- [ ] No post created

### Task 4.5: Test Post Create - Authenticated Success

**Setup:** Login as any role (USER or ADMIN), get token

**Test Case:** Authenticated createPost

**Headers:**
```
Authorization: Bearer <token>
```

**Expected Result:**
- ✅ Success - Post created

**Validation:**
- [ ] Post created successfully
- [ ] Post belongs to authenticated user (author_id matches)

### Task 4.6: Test Post Update - Non-Owner

**Setup:**
1. Login as USER A, create post
2. Login as USER B (different user), get token

**Test Case:** USER B updates USER A's post

**Headers:**
```
Authorization: Bearer <user-b-token>
```

**Expected Result:**
- ❌ Error: "Access denied: Insufficient permissions"

**Validation:**
- [ ] Returns error
- [ ] Post not modified

### Task 4.7: Test Post Update - Owner Success

**Setup:** Login as post author, get token

**Test Case:** Author updates own post

**Expected Result:**
- ✅ Success - Post updated

**Validation:**
- [ ] Post updated successfully
- [ ] Changes persist

### Task 4.8: Test Post Update - Admin Success

**Setup:** Login as ADMIN, update any post (not owned by admin)

**Test Case:** Admin updates another user's post

**Expected Result:**
- ✅ Success - Admin can update any post

**Validation:**
- [ ] Post updated successfully
- [ ] Admin bypass works

### Task 4.9: Test Post Delete - Owner and Admin

**Test Cases:**
- Owner deletes own post → ✅ Success
- Admin deletes any post → ✅ Success
- Non-owner deletes post → ❌ Error

**Validation:**
- [ ] Ownership checks work
- [ ] Admin bypass works
- [ ] Unauthorized access blocked

### Task 4.10: Test Queries Remain Public

**Test Cases:**
- Query posts (no auth) → ✅ Success
- Query users (no auth) → ✅ Success
- Query single post by ID (no auth) → ✅ Success
- Query post by slug (no auth) → ✅ Success

**Validation:**
- [ ] All queries work without authentication
- [ ] Public blog access maintained

---

## Phase 5: Validation and Cleanup

### Task 5.1: Validate OpenSpec

**Commands:**
```bash
openspec validate add-permission-based-authorization --strict
```

**Validation:**
- [ ] No validation errors
- [ ] All specs valid
- [ ] All requirements have scenarios

### Task 5.2: Code Review

**Review Checklist:**
- [ ] All 6 mutations have authorization guards
- [ ] Error messages are secure (don't leak sensitive info)
- [ ] Imports are correct
- [ ] No dead code introduced
- [ ] TypeScript and ReScript compile cleanly

### Task 5.3: Documentation Check

**Checklist:**
- [ ] proposal.md complete
- [ ] design.md documents all decisions
- [ ] tasks.md matches implementation
- [ ] All specs written

---

## Completion Checklist

**Auth Package:**
- [ ] Permission types added to Auth_Types.res
- [ ] authorize() function implemented
- [ ] TypeScript exports updated
- [ ] Package builds successfully

**GraphQL API:**
- [ ] authErrors.ts utility created
- [ ] All 6 mutations have authorization guards
- [ ] API builds and runs

**Testing:**
- [ ] All authorization scenarios tested manually
- [ ] Error messages validated
- [ ] Queries remain public

**OpenSpec:**
- [ ] Validation passes (`--strict` mode)
- [ ] All specs complete
- [ ] Ready for archiving

**Total Tasks:** 36
**Estimated Time:** 6-9 hours
