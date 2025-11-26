# Design: GraphQL TypeScript Codegen for Admin

## Context

The admin application uses `graphql-request` for GraphQL operations but lacks type safety. The dataProvider currently uses manual type assertions and untyped responses, which increases the risk of runtime errors and reduces developer productivity.

**Constraints:**
- Admin app is built with Vite (not a monorepo ReScript package)
- Uses `graphql-request` library (not Apollo or Relay)
- GraphQL API runs on `http://localhost:4000/graphql` in development
- Must support both dev (watch mode) and production (one-time generation) workflows

**Stakeholders:**
- Frontend developers working on admin panel
- Type safety and DX improvements

## Goals / Non-Goals

**Goals:**
- Generate TypeScript types for all GraphQL operations (queries + mutations)
- Provide typed document nodes compatible with `graphql-request`
- Automatically regenerate types during development when schema changes
- Zero runtime overhead (types only, no additional client code)

**Non-Goals:**
- Not replacing `graphql-request` with Apollo or Relay
- Not adding schema validation or mocking capabilities
- Not generating types for API server (server uses Pothos, which is already type-safe)
- Not adding GraphQL fragments or advanced codegen features initially

## Decisions

### Decision 1: Use `@graphql-typed-document-node` with GraphQL Code Generator

**Rationale:**
- `@graphql-typed-document-node/core` is lightweight (~1KB) and works seamlessly with `graphql-request`
- GraphQL Code Generator is the industry standard tool with extensive plugin ecosystem
- Typed document nodes provide type inference without runtime overhead
- Avoids need for manual type annotations on every query/mutation call

**Alternatives considered:**
1. Manual TypeScript interfaces
   - ❌ Requires manual updates when schema changes
   - ❌ Prone to drift between schema and types
   - ✅ No tooling required

2. GraphQL Request + `@graphql-codegen/typescript-graphql-request`
   - ❌ Deprecated plugin, not actively maintained
   - ❌ Generates SDK wrappers (adds runtime code)
   - ✅ More ergonomic API

3. Typed document node approach (chosen)
   - ✅ Zero runtime overhead
   - ✅ Works with existing `graphql-request` client
   - ✅ Industry standard, actively maintained
   - ❌ Requires GraphQL Code Generator setup

### Decision 2: Schema Introspection from Dev Server

**Rationale:**
- Development workflow: introspect from `http://localhost:4000/graphql`
- Production: same approach (API server must be running during build)
- Keeps schema as single source of truth in the API server
- No need to export/share SDL files across packages

**Alternatives considered:**
1. Export schema SDL from API package
   - ✅ Doesn't require API server to be running
   - ❌ Adds coupling between packages
   - ❌ Schema file could drift from actual API

2. Schema introspection (chosen)
   - ✅ Always in sync with running API
   - ✅ Simple configuration
   - ❌ Requires API server to be running during codegen

### Decision 3: Commit Generated Files

**Rationale:**
- Commit `apps/admin/src/generated/graphql.ts` to Git
- Allows builds to succeed without running API server first
- Makes CI/CD simpler (no need to start API for type checking)
- Team can see type changes in PR diffs

**Alternatives considered:**
1. Gitignore generated files
   - ✅ Smaller repo size
   - ❌ Requires API server for type checking
   - ❌ CI/CD complexity

2. Commit generated files (chosen)
   - ✅ Builds work without API server
   - ✅ Type changes visible in PRs
   - ❌ Larger diffs when schema changes

### Decision 4: Watch Mode Integration

**Rationale:**
- Run `graphql-codegen --watch` concurrently with `vite dev`
- Use `concurrently` or `npm-run-all` to manage multiple processes
- Types regenerate automatically when `.graphql` operations change or schema updates

**Implementation:**
```json
{
  "scripts": {
    "dev": "concurrently \"vite\" \"pnpm codegen:watch\"",
    "codegen": "graphql-codegen --config codegen.yml",
    "codegen:watch": "graphql-codegen --config codegen.yml --watch"
  }
}
```

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| API server must be running for codegen | Document requirement; add check script that verifies server is up |
| Schema changes break admin build | CI/CD should run codegen and fail fast; generated files committed provide safety net |
| Additional build step complexity | Watch mode makes it transparent during dev; prebuild script ensures production builds work |
| Codegen adds ~10s to cold start | Acceptable trade-off for type safety; watch mode makes subsequent changes instant |

## Migration Plan

1. **Phase 1: Setup (no breaking changes)**
   - Install dependencies
   - Create `codegen.yml` configuration
   - Generate initial types (commit to Git)

2. **Phase 2: Update operations (no breaking changes)**
   - Update query/mutation files to export typed documents
   - Keep existing `gql` exports for backward compatibility initially

3. **Phase 3: Update dataProvider (internal refactor)**
   - Replace manual type assertions with generated types
   - Test CRUD operations thoroughly

4. **Phase 4: Cleanup**
   - Remove old type assertions and workarounds
   - Update scripts to ensure watch mode is documented

**Rollback:** If codegen causes issues, revert commits and remove dependencies. No runtime impact since types are compile-time only.

## Open Questions

- ❓ Should we generate types for future resources (not just `users`)? → Yes, codegen will auto-detect all operations
- ❓ Do we want to generate React hooks (e.g., with `@graphql-codegen/typescript-react-query`)? → No, admin uses React Admin's data provider pattern
- ❓ Should we validate operations against schema during codegen? → Yes, codegen will fail on invalid operations by default
