# Project Context

## Purpose

CoreOfKeen is a modern, full-stack personal portfolio and resume management application. The project aims to provide:

- **Type-safe, GraphQL-first architecture** for flexible multi-platform support
- **Web portfolio** with server-side rendering for optimal performance
- **Admin dashboard** for content management via GraphQL
- **Resume management** with display and PDF export functionality
- **Future mobile support** through React Native with shared code

**Current Status:** Phase 1 - Planning & Documentation (GraphQL API Foundation next)

## Tech Stack

### Core Technologies
- **Primary Language (Clients):** ReScript v12.0.0-rc.4
- **Server Language:** TypeScript
- **Package Manager:** pnpm v10.22.0 (strictly enforced via packageManager field)
- **Monorepo:** pnpm workspaces

### Backend Stack
- **API Framework:** GraphQL Yoga
- **Schema Builder:** Pothos (code-first, Relay-compliant)
- **Database:** SQLite with better-sqlite3
- **Runtime:** Node.js >= 18.x

### Frontend Stack
- **Web Client:** ReScript + React + rescript-relay (Meta Relay)
- **Admin Panel:** React Admin (JavaScript/TypeScript) with custom GraphQL data provider
- **SSR:** Express + React SSR
- **Mobile (Future):** React Native + rescript-relay

### Mixed Stack Strategy
CoreOfKeen uses a **pragmatic mixed stack** for simplicity and maturity:
- **ReScript:** Web and mobile clients (type-safe, performant, functional)
- **TypeScript:** GraphQL server with Pothos (best-in-class schema builder)
- **JavaScript/TypeScript:** Admin panel with React Admin (rapid development, no ReScript bindings needed)

## Project Conventions

### Code Style

**ReScript:**
- Follow official [ReScript style guide](https://rescript-lang.org/docs/manual/latest/overview)
- Use descriptive, camelCase names for functions and variables
- Always provide explicit type annotations for public APIs
- Use `//` for inline comments, `/** */` for documentation
- Leverage functional programming: immutability by default
- Auto-opened module: `RescriptCore` is available in all modules

**TypeScript:**
- Strict mode enabled
- Explicit types for public APIs
- Use Pothos schema builder patterns for GraphQL

**General:**
- `.res.js` files are generated in-source alongside `.res` files
- ESM modules throughout (type: "module" in package.json)

### Architecture Patterns

**Monorepo Structure:**
- `packages/` - Shared libraries (core, graphql-schema, auth, ui, graphql-client)
- `apps/` - Applications (api, web, mobile)
- Cross-package dependencies managed via pnpm workspaces

**GraphQL Patterns:**
- Code-first schema with Pothos
- Relay-compliant (connections, nodes, global IDs)
- No GraphQL subscriptions initially (add later if needed)
- Single unified API for all clients

**Build System:**
- ReScript v12 intelligent incremental build system
- In-source compilation for ESM modules
- File watchers in dev mode (`-w` flag)
- Automatic dependency tracking across packages

**Key Architecture Decisions (see `/docs/adr/`):**
- ADR-001: GraphQL over REST
- ADR-002: Monorepo structure
- ADR-003: rescript-relay for clients
- ADR-004: SQLite database
- ADR-005: Code-first schema with Pothos
- ADR-006: React Admin without ReScript

### Testing Strategy

**Current Status:** No tests specified yet (Phase 1 focus is foundation)

**Planned Approach:**
- Unit tests for ReScript utilities and business logic
- GraphQL API integration tests
- Client-side tests for critical UI flows
- Test framework TBD (likely jest or vitest)

### Git Workflow

**Commit Conventions:**
Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(api): add user authentication endpoint
fix(web): resolve SSR hydration issue
docs: update architecture documentation
chore(deps): upgrade rescript to v12.0.0
```

**Branching Strategy:**
- `main` - production-ready code
- `feature/your-feature` - feature branches
- Create PRs for all changes
- Ensure `pnpm build` passes before submitting

## Domain Context

**Portfolio & Resume Management:**
- Users need to display professional information (bio, projects, skills, experience)
- Content should be editable via admin interface
- Resume data should be exportable to PDF format
- Public portfolio should be SEO-friendly (hence SSR)

**Multi-Platform Support:**
- Same content displayed on web and mobile
- GraphQL allows clients to query exactly what they need
- Shared UI components between React (web) and React Native (mobile)

**Admin vs Public Separation:**
- Public web client: read-only portfolio display
- Admin panel: full CRUD operations via GraphQL mutations
- Future authentication layer will protect admin routes

## Important Constraints

### Technical Constraints
- **Package Manager:** Must use pnpm v10.22.0 (enforced)
- **Node Version:** >= 18.x required
- **ReScript Version:** v12.0.0-rc.4 (RC version, may have edge cases)
- **Build System:** In-source compilation (`.res.js` files alongside `.res`)
- **Module System:** ESM only, no CommonJS

### Build Constraints
- ReScript compiler must be installed as devDependency in each ReScript package
- `@rescript/core` v1.6.1 is the standard library
- Monorepo builds use `pnpm -r res:build` for recursive package builds
- Use `pnpm res:build` to check compiler issues (per CLAUDE.md)

### Architecture Constraints
- No GraphQL subscriptions initially (keep it simple)
- SQLite for database (no external DB server needed)
- Relay-compliant GraphQL (required for rescript-relay)
- SSR required for web client (SEO and performance)

### Pragmatic Trade-offs
- Admin panel in JS/TS (not ReScript) for rapid development
- Mixed stack accepted for tool maturity and ecosystem

## External Dependencies

### Core Dependencies
- **@rescript/core** (v1.6.1) - ReScript standard library
- **rescript** (v12.0.0-rc.4) - ReScript compiler
- **GraphQL Yoga** - GraphQL server framework
- **Pothos** - Code-first GraphQL schema builder
- **better-sqlite3** - SQLite database driver
- **rescript-relay** - GraphQL client for ReScript (Meta Relay)
- **React Admin** - Admin panel framework

### Development Dependencies
- **pnpm** (v10.22.0) - Package manager
- **Express** - SSR server
- **React** - UI framework
- **React Native** (future) - Mobile framework

### Services & APIs
- **No external services currently** - Self-contained application
- **Future considerations:** File storage (S3/CDN), PDF generation service

### Documentation Dependencies
All architectural decisions documented in `/docs/adr/` should be consulted before making significant changes.
