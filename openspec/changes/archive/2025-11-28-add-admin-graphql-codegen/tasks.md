# Implementation Tasks

## 1. Setup Codegen Infrastructure

- [x] 1.1 Install codegen dependencies (`@graphql-codegen/cli`, `@graphql-codegen/typescript`, `@graphql-codegen/typescript-operations`, `@graphql-codegen/typed-document-node`)
- [x] 1.2 Install `@graphql-typed-document-node/core` for typed document node support
- [x] 1.3 Create `apps/admin/codegen.yml` configuration file
- [x] 1.4 Configure schema introspection from `http://localhost:4000/graphql`
- [x] 1.5 Configure output path to `apps/admin/src/generated/graphql.ts`
- [x] 1.6 Add `.gitignore` entry for generated files (or commit them based on team preference)

## 2. Configure Build Scripts

- [x] 2.1 Add `codegen` script to `apps/admin/package.json`: `graphql-codegen --config codegen.yml`
- [x] 2.2 Add `codegen:watch` script: `graphql-codegen --config codegen.yml --watch`
- [x] 2.3 Update `dev` script to run codegen in watch mode alongside Vite
- [x] 2.4 Add `prebuild` script to generate types before production build
- [x] 2.5 Test that codegen runs successfully with API server running

## 3. Update GraphQL Operations

- [x] 3.1 Update `apps/admin/src/graphql/queries/users.ts` to import and use typed document nodes
- [x] 3.2 Update `apps/admin/src/graphql/mutations/users.ts` to import and use typed document nodes
- [x] 3.3 Replace `gql` template literals with typed document node exports
- [x] 3.4 Verify generated types match expected GraphQL schema

## 4. Update DataProvider with Types

- [x] 4.1 Import generated types in `apps/admin/src/dataProvider/index.ts`
- [x] 4.2 Replace `Record<string, unknown>` with proper typed responses in `getList`
- [x] 4.3 Add types to `getOne`, `getMany`, `create`, `update`, `delete` methods
- [x] 4.4 Remove manual type assertions where generated types provide safety
- [x] 4.5 Update error handling to use typed error responses
- [x] 4.6 Add TypeScript checks for query variables (e.g., `GetUsersQueryVariables`)

## 5. Validation & Documentation

- [x] 5.1 Run `pnpm --filter @cok/admin type-check` to verify no TypeScript errors
- [x] 5.2 Run `pnpm --filter @cok/admin dev` to verify watch mode works
- [x] 5.3 Run `pnpm --filter @cok/admin build` to verify production build succeeds
- [x] 5.4 Test CRUD operations in admin UI to ensure types don't break runtime behavior
- [x] 5.5 Add comment in `codegen.yml` explaining schema source and output location
- [x] 5.6 Update `apps/admin/README.md` (if exists) with codegen instructions
