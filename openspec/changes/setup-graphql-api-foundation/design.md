# Design: GraphQL API Foundation

## Context

CoreOfKeen requires a GraphQL API server to support:
- Web portfolio client (ReScript + rescript-relay)
- Admin panel (React Admin with GraphQL data provider)
- Future mobile client (React Native + rescript-relay)

This change establishes the foundation based on ADR-001 (GraphQL over REST), ADR-004 (SQLite), and ADR-005 (Pothos schema builder).

**Constraints:**
- Must be Relay-compliant for rescript-relay clients
- Must export SDL for client code generation
- Must use SQLite (no external database server)
- Start without subscriptions (keep simple)
- TypeScript for server (ReScript GraphQL tooling less mature)

## Goals / Non-Goals

**Goals:**
- Working GraphQL server on `http://localhost:4000/graphql`
- Pothos schema builder configured with Relay plugin
- SQLite database initialized with proper configuration (WAL mode, pragmas)
- SDL export to `apps/api/schema.graphql` on server start
- Basic health check endpoint for monitoring
- Development workflow with hot reload

**Non-Goals:**
- Authentication/authorization (Phase 3)
- Actual data models (Post, User, etc.) - comes in later changes
- Production deployment configuration
- GraphQL subscriptions
- DataLoader for N+1 optimization (add when needed)

## Decisions

### Decision 1: TypeScript for API Server

**What:** Build the GraphQL API server in TypeScript, not ReScript.

**Why:**
- Pothos is TypeScript-native with excellent DX
- Broader ecosystem for GraphQL Yoga, better-sqlite3
- Team already using mixed stack (see ADR-006)
- SDL export bridges type safety to ReScript clients

**Alternatives Considered:**
- ReScript server: Immature GraphQL tooling, fewer bindings
- JavaScript: Less type safety than TypeScript

### Decision 2: GraphQL Yoga over Apollo Server

**What:** Use GraphQL Yoga as the GraphQL server framework.

**Why:**
- Modern, lightweight, standards-compliant
- Better defaults than Apollo (no telemetry, simpler setup)
- Easy integration with Express or standalone
- Excellent documentation and active development

**Alternatives Considered:**
- Apollo Server: Heavier, more complex, commercial focus
- Express-GraphQL: Deprecated in favor of GraphQL Yoga

### Decision 3: In-Source SDL Export

**What:** Export schema.graphql to `apps/api/schema.graphql` on server startup.

**Why:**
- Clients (rescript-relay, React Admin) need SDL for type generation
- Keeps SDL co-located with API source
- Simple implementation (fs.writeFileSync)
- Automatically stays in sync

**Alternatives Considered:**
- Separate schema repo: Adds complexity, sync issues
- Manual schema file: Will drift from code

### Decision 4: SQLite Configuration

**What:** Use WAL (Write-Ahead Logging) mode with optimized pragmas.

**Why:**
- WAL enables better concurrent reads
- Optimized pragmas improve performance
- Crash-safe and ACID-compliant
- Standard SQLite best practices (per ADR-004)

**Configuration:**
```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA cache_size = -64000;  -- 64MB cache
PRAGMA temp_store = MEMORY;
```

### Decision 5: Minimal Schema to Start

**What:** Create only Query and Mutation root types, no actual data types yet.

**Why:**
- Validates infrastructure without premature modeling
- Allows testing of SDL export
- Keeps this change tightly scoped
- Actual types (Post, User) come in follow-up changes

**Example:**
```typescript
builder.queryType({
  fields: (t) => ({
    health: t.string({
      resolve: () => 'OK',
    }),
  }),
});

builder.mutationType({});
```

## Architecture

### Directory Structure

```
apps/api/
├── src/
│   ├── server.ts           # Express + GraphQL Yoga setup
│   ├── db/
│   │   ├── database.ts     # SQLite connection & config
│   │   └── migrations/     # Future: migration scripts
│   ├── schema/
│   │   ├── builder.ts      # Pothos builder instance
│   │   ├── index.ts        # Schema assembly & SDL export
│   │   └── types/          # Future: type definitions
│   └── index.ts            # Entry point
├── schema.graphql          # Exported SDL (generated)
├── data/
│   └── database.db         # SQLite database file
├── package.json
└── tsconfig.json
```

### Data Flow

```
Client Request
    ↓
GraphQL Yoga Server (Express)
    ↓
Pothos Schema (Type-Safe)
    ↓
Resolvers
    ↓
SQLite Database (better-sqlite3)
    ↓
Response (JSON)
```

### Server Startup Sequence

1. Initialize SQLite connection with pragmas
2. Build Pothos schema with Relay plugin
3. Export SDL to `schema.graphql`
4. Create GraphQL Yoga instance with schema
5. Mount Yoga on Express at `/graphql`
6. Start server on port 4000
7. Log GraphQL endpoint URL

## Risks / Trade-offs

### Risk 1: TypeScript/ReScript Boundary

**Risk:** Schema in TypeScript, clients in ReScript - potential type mismatch.

**Mitigation:**
- SDL is the contract between them
- Both consume standard GraphQL
- rescript-relay generates types from SDL automatically
- Type safety maintained via SDL

### Risk 2: SQLite Limitations

**Risk:** SQLite may not scale with high concurrent writes.

**Mitigation:**
- Use case is read-heavy (per ADR-004)
- WAL mode improves concurrency
- Migration path to PostgreSQL documented
- Sufficient for Phase 1-4 (estimated 6+ months)

### Risk 3: Pothos API Changes

**Risk:** Pothos is evolving, breaking changes possible.

**Mitigation:**
- Pin versions in package.json
- Pothos is stable and widely used
- Breaking changes well-documented
- Community support available

### Risk 4: SDL Export Timing

**Risk:** Clients might use stale SDL if server updated but not restarted.

**Mitigation:**
- Dev mode watches for changes and restarts
- SDL export on every server start
- Can add explicit "export-schema" script if needed

## Migration Plan

N/A - This is initial setup, no existing system to migrate from.

## Validation Strategy

**Manual Testing:**
1. Start server: `pnpm --filter api dev`
2. Visit GraphQL playground: `http://localhost:4000/graphql`
3. Query health endpoint: `{ health }`
4. Verify SDL export: `cat apps/api/schema.graphql`
5. Check SQLite database: `ls apps/api/data/database.db`

**Automated Testing (Future):**
- Integration tests for GraphQL queries
- Schema validation tests
- Database connection tests

## Success Criteria

- [ ] Server starts without errors on port 4000
- [ ] GraphQL playground accessible at `/graphql`
- [ ] Health query returns "OK"
- [ ] `schema.graphql` exports with Query and Mutation types
- [ ] SQLite database file created in `data/` directory
- [ ] Database configured with WAL mode
- [ ] Development mode restarts on file changes
- [ ] All TypeScript compiles without errors

## Open Questions

None - requirements are clear based on ADRs.

## References

- [ADR-001: GraphQL over REST](../../docs/adr/001-graphql-over-rest.md)
- [ADR-004: SQLite Database](../../docs/adr/004-sqlite-database.md)
- [ADR-005: Code-First Schema with Pothos](../../docs/adr/005-code-first-pothos-schema.md)
- [GraphQL Yoga Docs](https://the-guild.dev/graphql/yoga-server)
- [Pothos Relay Plugin](https://pothos-graphql.dev/docs/plugins/relay)
- [better-sqlite3 Docs](https://github.com/WiseLibs/better-sqlite3)
