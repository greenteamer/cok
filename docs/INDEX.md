# Documentation Index

> **🤖 AI Assistant Navigation Guide** - Start here for efficient context usage

**Last Updated:** 2025-11-25

## Quick Navigation by Task

### 🏗️ Building & Running
- **Initial setup:** DEVELOPMENT.md:L53-97 (clone, install, build)
- **Dev commands:** DEVELOPMENT.md:L99-150 (watch mode, dev servers)
- **Build commands:** `pnpm build`, `pnpm dev` (see CLAUDE.md)
- **Troubleshooting:** DEVELOPMENT.md:L800+ (common issues)

### 📝 Making Changes

#### GraphQL Schema
- **Quick reference:** GRAPHQL_SCHEMA.md:L18-50 (code-first with Pothos)
- **Adding types:** GRAPHQL_SCHEMA.md:L92-200
- **Schema location:** `apps/api/src/schema/` (TypeScript + Pothos)
- **Decision context:** adr/005-code-first-pothos-schema.md

#### Database
- **Schema overview:** DATABASE.md:L56-110 (ERD + tables)
- **Migrations:** DATABASE.md:L336-454 (format + running)
- **Query patterns:** DATABASE.md:L456-580
- **Decision context:** adr/004-sqlite-database.md

#### Adding Packages
- **Package structure:** PACKAGES.md:L19-41 (status + dependencies)
- **Creating packages:** ARCHITECTURE.md:L718-729 (when to create)
- **Package development:** PACKAGES.md:L50-150

### 🤔 Understanding Architecture

#### High-Level
- **System overview:** ARCHITECTURE.md:L38-110 (diagram + layers)
- **Core principles:** ARCHITECTURE.md:L29-36 (6 principles)
- **Tech stack:** ARCHITECTURE.md:L130-145 (all technologies)

#### Specific Topics
- **GraphQL client:** ARCHITECTURE.md:L297-345 (rescript-relay + Relay)
- **Auth flow:** ARCHITECTURE.md:L515-594 (JWT + authorization)
- **Data flow:** ARCHITECTURE.md:L425-513 (queries + mutations)
- **Type safety:** ARCHITECTURE.md:L597-654 (end-to-end types)

### 📚 Design Decisions

#### Quick Summary
| Decision | File | Key Reason | Line |
|----------|------|------------|------|
| GraphQL over REST | adr/001 | Type safety, single endpoint | L15-30 |
| Monorepo structure | adr/002 | Code sharing web/mobile | L20-40 |
| rescript-relay | adr/003 | Type-safe GraphQL client | L25-50 |
| SQLite database | adr/004 | Simple start, easy migration | L20-40 |
| Pothos (code-first) | adr/005 | TypeScript type safety | L30-60 |
| React Admin (JS/TS) | adr/006 | Mature, not worth ReScript | L25-45 |

#### Full Context
- **All decisions:** adr/README.md (index with status)
- **Individual ADRs:** adr/00X-*.md (full context + alternatives)

## Documentation Map

### 📖 Entry Points (Read First)
```
INDEX.md (this file)          ← 🎯 Start here
├─ Quick navigation by task
├─ Technology quick reference
└─ Line number references for efficient reading
```

### 🚀 Getting Started
```
DEVELOPMENT.md               ← Setup + daily workflow
├─ Prerequisites (L21-51)
├─ Initial setup (L53-97)
├─ Development workflow (L99-200)
├─ Common tasks (L600-750)
└─ Troubleshooting (L800+)
```

### 🏛️ Architecture Deep Dives
```
ARCHITECTURE.md              ← System design
├─ Overview (L20-110)
├─ Tech stack (L130-145)
├─ Package architecture (L147-295)
├─ Data flow (L425-513)
└─ Design patterns (L715-810)

DATABASE.md                  ← Database design
├─ Schema overview (L56-110)
├─ Table definitions (L107-229)
├─ Migrations (L336-454)
└─ Query patterns (L456-580)

GRAPHQL_SCHEMA.md           ← GraphQL API design
├─ Schema structure (L48-110)
├─ Type definitions (L112-300)
├─ Pothos patterns (L400-600)
└─ Best practices (L800+)

PACKAGES.md                  ← Package reference
├─ Package overview (L19-41)
├─ Package details (L44-500)
└─ Development guide (L600+)
```

### 🗂️ Decision Records
```
adr/
├─ README.md                 ← ADR index + template
├─ DECISIONS.md              ← Quick summary table (see below)
├─ 001-graphql-over-rest.md
├─ 002-monorepo-structure.md
├─ 003-rescript-relay.md
├─ 004-sqlite-database.md
├─ 005-code-first-pothos-schema.md
└─ 006-react-admin-without-rescript.md
```

### 📋 Other Docs
```
ROADMAP.md                   ← Project phases + timeline
DEPLOYMENT.md               ← Deployment strategies
```

## Technology Quick Reference

### Stack Overview
| Layer | Technology | Purpose | Docs |
|-------|-----------|---------|------|
| **Language (Client)** | ReScript 12.0.0-rc.4 | Type-safe FP (web/mobile) | ARCHITECTURE.md:L134 |
| **Language (Server)** | TypeScript | Type-safe API | ARCHITECTURE.md:L135 |
| **Language (Admin)** | JavaScript/TypeScript | Admin panel | ARCHITECTURE.md:L136 |
| **Package Manager** | pnpm 10.22.0 | Monorepo mgmt | CLAUDE.md:L9 |
| **API** | GraphQL Yoga + Pothos | GraphQL server | ARCHITECTURE.md:L138 |
| **Database** | better-sqlite3 | Embedded SQLite | DATABASE.md:L22-29 |
| **Client (Web/Mobile)** | rescript-relay | Type-safe Relay | adr/003 |
| **Admin Client** | React Admin | Admin CRUD | adr/006 |
| **UI** | React 18+ | Web/mobile UI | ARCHITECTURE.md:L142 |

### Key File Locations
```
monorepo/
├── apps/
│   └── api/
│       ├── src/
│       │   ├── schema/          ← GraphQL schema (Pothos, TypeScript)
│       │   │   ├── builder.ts   ← Schema builder setup
│       │   │   └── types/       ← Type definitions + resolvers
│       │   ├── db/
│       │   │   ├── migrations/  ← SQL migration files
│       │   │   └── queries/     ← Query builders
│       │   └── services/        ← Business logic
│       ├── schema.graphql       ← Exported SDL (for rescript-relay)
│       └── data/database.db     ← SQLite file (gitignored)
│
└── packages/
    └── core/                    ← Foundation utilities
        └── src/                 ← ReScript source files
```

### Common Commands
```bash
# Build
pnpm build              # Build all ReScript packages
pnpm res:build          # Same as above

# Development
pnpm dev                # Watch mode for all packages
npm run res:build       # Check compiler issues (per CLAUDE.md)

# API Server (when implemented)
cd apps/api && pnpm dev # Run GraphQL API server
```

## AI Assistant Usage Guide

### Efficient Context Loading Strategy

**For quick questions:** Read only the referenced line ranges
```
Example: "How do I run dev server?"
→ Read DEVELOPMENT.md:L99-150 (not the whole 904 lines)
```

**For implementation tasks:** Load relevant sections only
```
Example: "Add a new GraphQL type"
→ Read GRAPHQL_SCHEMA.md:L18-50 (overview)
→ Read apps/api/src/schema/types/User.ts (example)
→ Implement new type
```

**For understanding decisions:** Start with summary, go deeper if needed
```
Example: "Why SQLite?"
→ Read adr/DECISIONS.md (1-line answer)
→ Optional: Read adr/004-sqlite-database.md (full context)
```

### When to Read What

| Question Type | Read This | Not This |
|--------------|-----------|----------|
| "How do I...?" | Specific section in DEVELOPMENT.md | Entire architecture docs |
| "Why did we...?" | adr/DECISIONS.md first | Full ADR (unless needed) |
| "What's the structure?" | ARCHITECTURE.md:L38-110 | All detail sections |
| "Schema format?" | GRAPHQL_SCHEMA.md:L48-110 | All examples |
| "Migration format?" | DATABASE.md:L350-384 | All query patterns |

### Avoiding Over-Reading

❌ **Don't:** Load entire ARCHITECTURE.md (815 lines) for "What's our stack?"
✅ **Do:** Read ARCHITECTURE.md:L130-145 (15 lines)

❌ **Don't:** Read all ADRs to understand why GraphQL
✅ **Do:** Read adr/DECISIONS.md summary, then adr/001 if needed

❌ **Don't:** Read DATABASE.md top-to-bottom for table schema
✅ **Do:** Jump to DATABASE.md:L107-229 (table definitions)

## Document Statistics

**Total documentation:** ~4,700 lines
- Main docs: ~4,100 lines
- ADRs: ~2,600 lines (including README)

**Largest files:**
1. GRAPHQL_SCHEMA.md: 974 lines
2. DEVELOPMENT.md: 904 lines
3. ARCHITECTURE.md: 815 lines
4. PACKAGES.md: 750 lines
5. DATABASE.md: 659 lines

**Target context reduction:** 60-80% for common questions

---

## Maintaining This Index

**When you update documentation, keep this index in sync:**

### Update Checklist

**If you modify a major doc:**
- [ ] Verify line number references in this INDEX.md
- [ ] Update TL;DR section in the modified doc
- [ ] Update "Last Updated" date
- [ ] Check CLAUDE.md examples for line number accuracy

**If you add/modify an ADR:**
- [ ] Update docs/adr/DECISIONS.md summary
- [ ] Update docs/adr/README.md index
- [ ] Update quick reference table in this INDEX.md (L42-51)

**If you add new major documentation:**
- [ ] Add TL;DR section at top (see CLAUDE.md for template)
- [ ] Add entry to this INDEX.md with line ranges
- [ ] Update CLAUDE.md if new category

**Line numbers shift frequently!** After significant edits, verify all references are accurate.

**See:** CLAUDE.md:L60-122 for full documentation update guidelines.

---

## Related Files

- **Project instructions:** /CLAUDE.md (project-specific AI guidance)
- **Global instructions:** ~/.claude/CLAUDE.md (user preferences)
- **OpenSpec:** /openspec/AGENTS.md (change proposal workflow)

---

**💡 Tip:** Always start with this INDEX.md. It's designed to minimize context usage while maximizing information access.
