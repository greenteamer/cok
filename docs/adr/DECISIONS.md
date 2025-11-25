# Architecture Decision Summary

> **Quick reference for AI assistants** - For full context, see individual ADRs

**Last Updated:** 2025-11-25

## TL;DR: Key Decisions

| # | Decision | Chosen | Why (One Sentence) | Status |
|---|----------|--------|-------------------|--------|
| 001 | API Architecture | **GraphQL** | Type safety + single endpoint for multi-platform | ✅ Accepted |
| 002 | Project Structure | **Monorepo** | Share code between web, mobile, and API | ✅ Accepted |
| 003 | GraphQL Client | **rescript-relay** | Type-safe Relay client for ReScript | ✅ Accepted |
| 004 | Database | **SQLite** | Simple start, easy PostgreSQL migration later | ✅ Accepted |
| 005 | Schema Approach | **Pothos (code-first)** | TypeScript type safety + automatic Relay compliance | ✅ Accepted |
| 006 | Admin Panel | **React Admin (JS/TS)** | Mature ecosystem, not worth ReScript investment | ✅ Accepted |

## Decision Details

### 001: GraphQL over REST
**File:** [001-graphql-over-rest.md](./001-graphql-over-rest.md)

**Chosen:** GraphQL (GraphQL Yoga)

**Key Reasons:**
- Single API for web, admin, and mobile
- Type safety end-to-end
- Client-specified queries (no over/under-fetching)
- Excellent ReScript/Relay integration

**Alternatives Rejected:**
- REST: Too verbose, versioning issues, over/under-fetching
- gRPC: Limited browser support, complex setup

**Key Consequence:** Must maintain GraphQL schema as source of truth

---

### 002: Monorepo Structure
**File:** [002-monorepo-structure.md](./002-monorepo-structure.md)

**Chosen:** pnpm monorepo

**Key Reasons:**
- Share packages between web, mobile, admin, API
- Single dependency management
- Atomic commits across packages
- Easy refactoring

**Alternatives Rejected:**
- Polyrepo: Too much duplication, harder to refactor
- Yarn workspaces: pnpm is faster, better disk usage

**Key Consequence:** Must manage workspace dependencies carefully

---

### 003: rescript-relay for GraphQL Client
**File:** [003-rescript-relay.md](./003-rescript-relay.md)

**Chosen:** rescript-relay (Relay GraphQL client)

**Key Reasons:**
- 100% type-safe GraphQL queries
- Fragment co-location
- Automatic normalization + caching
- Works with both web and React Native

**Alternatives Rejected:**
- Apollo Client: No ReScript bindings, less type-safe
- urql: Smaller ecosystem, less mature
- Custom fetch: No caching, no normalization

**Key Consequence:** Learning curve for Relay patterns (fragments, connections)

---

### 004: SQLite as Primary Database
**File:** [004-sqlite-database.md](./004-sqlite-database.md)

**Chosen:** SQLite 3 (better-sqlite3)

**Key Reasons:**
- Zero configuration (single file)
- Fast for read-heavy workloads
- Easy development (quick reset)
- Smooth PostgreSQL migration path when needed

**Alternatives Rejected:**
- PostgreSQL: Overkill for early stage, harder setup
- MySQL: Same as PostgreSQL
- NoSQL: Less structure, harder to query

**When to Migrate:** When concurrent writes become bottleneck or need advanced features

**Key Consequence:** Limited concurrent write performance (fine for Phase 1-3)

---

### 005: Code-First Schema with Pothos
**File:** [005-code-first-pothos-schema.md](./005-code-first-pothos-schema.md)

**Chosen:** Pothos GraphQL (code-first, TypeScript)

**Key Reasons:**
- Full TypeScript type inference
- Automatic Relay compliance (Node interface, connections)
- Exports SDL for rescript-relay
- Type-safe resolver context

**Alternatives Rejected:**
- Schema-first (SDL): Duplicates types, manual sync
- GraphQL.js: No type inference, verbose
- TypeGraphQL: Less flexible, decorator-heavy
- Nexus: Inactive development

**Key Consequence:** Schema defined in TypeScript, SDL is generated artifact

---

### 006: React Admin without ReScript
**File:** [006-react-admin-without-rescript.md](./006-react-admin-without-rescript.md)

**Chosen:** React Admin (JavaScript/TypeScript)

**Key Reasons:**
- Mature admin framework (7+ years)
- Rich ecosystem (plugins, themes, data providers)
- Not worth ReScript investment for admin-only features
- GraphQL data provider available

**Alternatives Rejected:**
- Build custom ReScript admin: Too much work
- Refine: Less mature than React Admin
- AdminJS: Node.js focused, not frontend-first

**Key Consequence:** Admin code is JS/TS while rest is ReScript (acceptable trade-off)

---

## Decision Timeline

```
2025-11-17: Initial architecture decisions (ADR-001 through ADR-006)
```

## Related Documentation

- **Full ADR Index:** [README.md](./README.md)
- **Architecture:** [../ARCHITECTURE.md](../ARCHITECTURE.md)
- **Quick Navigation:** [../INDEX.md](../INDEX.md)

---

## Usage Guide for AI Assistants

### When to Read This File
✅ User asks: "Why did we choose X?"
✅ Quick context about architectural decisions
✅ Need to understand trade-offs quickly

### When to Read Individual ADRs
✅ Need detailed alternatives analysis
✅ Need full context and consequences
✅ Making similar decisions
✅ Challenging existing decision

### Example Workflow
```
User: "Why SQLite instead of PostgreSQL?"

1. Read DECISIONS.md (this file)
   → Get 1-sentence answer: "Simple start, easy migration later"
   → See key reasons and alternatives rejected

2. If more context needed, read ADR-004
   → Full requirements analysis
   → Detailed alternatives comparison
   → Migration strategy

3. If implementation needed, read DATABASE.md
   → Schema design
   → Migration files
   → Query patterns
```

---

## Maintaining This Summary

**When you add a new ADR:**

1. Add row to TL;DR table at top (L7-13)
2. Add detailed summary section with alternatives and consequences
3. Update "Total Decisions" count below
4. Update "Last Updated" with new ADR number and date
5. Update docs/adr/README.md index
6. If decision is fundamental, update docs/INDEX.md quick reference table

**Format for new entries:**

```markdown
### 00X: [Decision Title]
**File:** [00X-filename.md](./00X-filename.md)

**Chosen:** [Technology/approach]

**Key Reasons:**
- Reason 1
- Reason 2

**Alternatives Rejected:**
- Alternative 1: Why not
- Alternative 2: Why not

**Key Consequence:** [Main impact]
```

**See:** CLAUDE.md:L73-77 for full ADR update guidelines.

---

**Total Decisions:** 6 accepted
**Last Updated:** ADR-006 (2025-11-17)
