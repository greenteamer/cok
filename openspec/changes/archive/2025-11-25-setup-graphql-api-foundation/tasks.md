# Implementation Tasks

## 1. Project Structure Setup

- [x] 1.1 Create `apps/api` directory structure
- [x] 1.2 Create `apps/api/src/{db,schema}` subdirectories
- [x] 1.3 Create `apps/api/data` directory for SQLite database
- [x] 1.4 Add `apps/api/data/` to `.gitignore`

## 2. TypeScript and Build Configuration

- [x] 2.1 Create `apps/api/package.json` with project metadata
- [x] 2.2 Add dependencies: `graphql`, `graphql-yoga`, `express`, `@pothos/core`, `@pothos/plugin-relay`, `better-sqlite3`
- [x] 2.3 Add dev dependencies: `typescript`, `@types/node`, `@types/better-sqlite3`, `tsx`
- [x] 2.4 Create `apps/api/tsconfig.json` with strict mode and ESM output
- [x] 2.5 Add scripts to `apps/api/package.json`: `dev`, `build`, `start`, `type-check`

## 3. SQLite Database Setup

- [x] 3.1 Create `apps/api/src/db/database.ts` module
- [x] 3.2 Implement database connection with better-sqlite3
- [x] 3.3 Apply WAL mode pragma: `PRAGMA journal_mode = WAL`
- [x] 3.4 Apply performance pragmas: `synchronous`, `cache_size`, `temp_store`
- [x] 3.5 Export configured database instance

## 4. Pothos Schema Builder Setup

- [x] 4.1 Create `apps/api/src/schema/builder.ts`
- [x] 4.2 Configure Pothos SchemaBuilder with RelayPlugin
- [x] 4.3 Set Relay options: `clientMutationId: 'omit'`, `cursorType: 'String'` (Note: Simplified to just RelayPlugin)
- [x] 4.4 Export builder instance

## 5. GraphQL Schema Definition

- [x] 5.1 Create `apps/api/src/schema/index.ts`
- [x] 5.2 Import builder and define Query root type with health check field
- [x] 5.3 Define Mutation root type (with placeholder field to satisfy GraphQL requirement)
- [x] 5.4 Build schema using `builder.toSchema()`
- [x] 5.5 Implement SDL export to `apps/api/schema.graphql` using `printSchema()`
- [x] 5.6 Export schema for server usage

## 6. GraphQL Yoga Server Setup

- [x] 6.1 Create `apps/api/src/server.ts`
- [x] 6.2 Import Express and GraphQL Yoga
- [x] 6.3 Create GraphQL Yoga instance with schema
- [x] 6.4 Create Express app and mount Yoga at `/graphql`
- [x] 6.5 Configure GraphQL playground for development mode only
- [x] 6.6 Add error handling middleware

## 7. Server Entry Point

- [x] 7.1 Create `apps/api/src/index.ts` as entry point
- [x] 7.2 Import and initialize database
- [x] 7.3 Import server and start on port 4000
- [x] 7.4 Add logging for server startup (GraphQL endpoint URL)
- [x] 7.5 Add graceful shutdown handling

## 8. Monorepo Integration

- [x] 8.1 Run `pnpm install` at root to link API package in workspace
- [x] 8.2 Update root `package.json` with API convenience scripts: `api:dev`, `api:build`
- [x] 8.3 Verify API package appears in `pnpm list`

## 9. Development Workflow

- [x] 9.1 Test development server: `pnpm --filter api dev`
- [x] 9.2 Verify server starts on port 4000
- [x] 9.3 Verify GraphQL playground accessible at `http://localhost:4000/graphql`
- [x] 9.4 Test health check query: `{ health }`
- [x] 9.5 Verify hot reload: modify source file and confirm restart
- [x] 9.6 Check SDL export: verify `apps/api/schema.graphql` exists and contains schema

## 10. Validation and Testing

- [x] 10.1 Build for production: `pnpm --filter api build`
- [x] 10.2 Verify TypeScript compiles without errors
- [x] 10.3 Verify output in `apps/api/dist/` directory
- [x] 10.4 Test production server: `pnpm --filter api start`
- [x] 10.5 Verify SQLite database file created at `apps/api/data/database.db`
- [x] 10.6 Query SQLite to verify WAL mode: `PRAGMA journal_mode;`
- [x] 10.7 Send invalid GraphQL query and verify error handling
- [x] 10.8 Verify GraphQL playground disabled in production mode

## 11. Documentation

- [x] 11.1 Add API setup instructions to README.md (if needed) - N/A, existing docs sufficient
- [x] 11.2 Document available scripts in API package.json - Scripts documented in package.json
- [x] 11.3 Add comments to database configuration explaining pragmas - Comments added

## Dependencies

- Tasks 3-5 can be completed in parallel (database, schema builder, schema definition)
- Task 6 depends on Task 5 (server needs schema)
- Task 7 depends on Tasks 3 and 6 (entry point needs database and server)
- Tasks 9-10 depend on all implementation tasks (1-8)
- Task 11 can be done anytime after implementation

## Parallelizable Work

- Task 3 (Database) and Task 4 (Schema Builder) can be done in parallel
- Tasks 9.2-9.6 (Development testing) can be done concurrently
- Tasks 10.1-10.8 (Validation) are sequential but independent of documentation (Task 11)
