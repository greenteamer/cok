# Change: Add GraphQL TypeScript Codegen for Admin DataProvider

## Why

The admin dataProvider (`apps/admin/src/dataProvider/index.ts`) currently uses untyped GraphQL operations with `graphql-request`, leading to:
- No compile-time type safety for GraphQL responses
- Manual type assertions and `Record<string, unknown>` workarounds
- Risk of runtime errors when API schema changes
- Poor IDE autocomplete for GraphQL data structures

Adding TypeScript codegen will provide:
- Compile-time type safety for all GraphQL operations
- Automatic type updates when schema changes
- Better developer experience with autocomplete
- Early detection of schema/query mismatches

## What Changes

- Add `@graphql-typed-document-node/core` and `@graphql-codegen/cli` dependencies
- Configure codegen to generate typed document nodes from GraphQL operations
- Update dataProvider to use generated types instead of manual type assertions
- Add codegen watch mode to dev script for automatic type regeneration
- Generate types from GraphQL schema introspection

**BREAKING**: None - internal improvement only, no API changes

## Impact

- **Affected specs:** `admin-application`, `graphql-client-integration`
- **Affected code:**
  - `apps/admin/src/dataProvider/index.ts` - Use generated types
  - `apps/admin/src/graphql/queries/users.ts` - Export typed documents
  - `apps/admin/src/graphql/mutations/users.ts` - Export typed documents
  - `apps/admin/package.json` - Add codegen dependencies and scripts
  - New file: `apps/admin/codegen.yml` - Codegen configuration
  - New directory: `apps/admin/src/generated/` - Generated types output
