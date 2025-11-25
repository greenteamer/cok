# Change: Setup GraphQL API Foundation

## Why

The project has completed Phase 1 (Planning & Documentation) and is ready to move to Phase 2: implementing the GraphQL API foundation. This is the core infrastructure that all future features (portfolio, resume, admin panel) will build upon. Without this foundation, no backend features can be developed or consumed by clients.

## What Changes

- **Infrastructure**: Create `apps/api` application with TypeScript, GraphQL Yoga server, and development tooling
- **Schema Foundation**: Configure Pothos schema builder with Relay-compliant patterns (Node interface, connections)
- **Database Setup**: Initialize SQLite database with better-sqlite3 and connection configuration
- **Development Workflow**: Add development scripts, SDL export for rescript-relay, and basic health check endpoint
- **Monorepo Integration**: Configure the API app in pnpm workspace with proper build and dev scripts

## Impact

**New Capabilities:**
- `graphql-server` - GraphQL Yoga server infrastructure
- `graphql-schema` - Pothos schema builder with Relay compliance
- `database-foundation` - SQLite database setup
- `api-development` - Development workflow and tooling

**Affected Code:**
- `apps/api/` (new application)
- Root `package.json` (add API scripts)
- `pnpm-workspace.yaml` (already configured for apps/*)

**Dependencies Added:**
- TypeScript (~5.x)
- GraphQL Yoga (latest)
- Pothos (@pothos/core, @pothos/plugin-relay)
- better-sqlite3 (latest)
- Express (for hosting GraphQL Yoga)

**Breaking Changes:**
None - this is net-new infrastructure with no existing API to break.
