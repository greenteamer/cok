# Core of Keen - Monorepo

> A type-safe, GraphQL-first monorepo for personal portfolio and resume management with multi-platform support (Web, Admin, Mobile)

## Project Status

**Current Phase:** 📋 Planning & Documentation
**Next Milestone:** Phase 1 - GraphQL API Foundation

## Overview

Core of Keen is a modern, full-stack application built with ReScript, GraphQL, and React. The project follows a monorepo architecture designed to support web, admin, and mobile (React Native) clients through a unified GraphQL API.

### Key Features

- **Type-Safe Throughout** - ReScript provides end-to-end type safety
- **GraphQL API** - Single, flexible API for all clients
- **Multi-Platform Ready** - Shared code between web and React Native
- **Server-Side Rendering** - Optimized web performance
- **Admin Dashboard** - Content management via GraphQL
- **Resume Management** - Display and PDF export functionality

## Tech Stack

### Core Technologies

- **Primary Language:** ReScript v12.0.0-rc.4 (web/mobile clients)
- **Server Language:** TypeScript (GraphQL server)
- **Package Manager:** pnpm v10.22.0
- **API:** GraphQL Yoga + Pothos (code-first, Relay-compliant)
- **Database:** SQLite (better-sqlite3)
- **Client (Web/Mobile):** rescript-relay (Meta Relay)
- **Admin Panel:** React Admin (JavaScript/TypeScript)
- **UI:** React (web) + React Native (mobile, future)
- **SSR:** Express + React SSR

### Mixed Stack Strategy

Core of Keen uses a **pragmatic mixed stack** for simplicity and maturity:
- **ReScript:** Web and mobile clients (type-safe, performant)
- **TypeScript:** GraphQL server with Pothos (best-in-class schema builder)
- **JavaScript/TypeScript:** Admin panel with React Admin (rapid development)

### Architecture

```
┌──────────────────────────────────────────────────────────┐
│                      Clients                              │
│  ┌────────────────┐              ┌────────────────┐     │
│  │   Web Client   │              │  React Admin   │     │
│  │   (ReScript)   │              │    (JS/TS)     │     │
│  │      +         │              │       +        │     │
│  │ rescript-relay │              │ Custom Data    │     │
│  │                │              │   Provider     │     │
│  └────────┬───────┘              └────────┬───────┘     │
│           │                               │             │
│           │    Both use same GraphQL API  │             │
│           └───────────────┬───────────────┘             │
└───────────────────────────┼───────────────────────────────┘
                            │
                ┌───────────▼──────────┐
                │   GraphQL Yoga       │
                │        +             │
                │     Pothos           │
                │   (TypeScript)       │
                │  Relay-compliant     │
                │  (no subscriptions)  │
                └───────────┬──────────┘
                            │
                ┌───────────▼──────────┐
                │   SQLite Database    │
                └──────────────────────┘

┌──────────────────────────────────────────────────────────┐
│                  Shared Packages                          │
│  ┌──────────────┐   ┌──────────────┐                    │
│  │graphql-schema│   │     auth     │                    │
│  │ (TypeScript) │   │ (ReScript)   │                    │
│  │   Pothos     │   │              │                    │
│  └──────────────┘   └──────────────┘                    │
│  ┌──────────────┐   ┌──────────────┐                    │
│  │      ui      │   │     core     │                    │
│  │ (ReScript)   │   │ (ReScript)   │                    │
│  └──────────────┘   └──────────────┘                    │
└──────────────────────────────────────────────────────────┘
```

## Project Structure

```
monorepo/
├── README.md                    # 👈 You are here
├── CLAUDE.md                    # Claude Code instructions
├── package.json                 # Root workspace configuration
├── pnpm-workspace.yaml          # pnpm workspace definition
├── docs/                        # 📚 All documentation
│   ├── ARCHITECTURE.md          # System architecture details
│   ├── DEVELOPMENT.md           # Development setup & workflows
│   ├── GRAPHQL_SCHEMA.md        # GraphQL schema design
│   ├── DATABASE.md              # Database schema & migrations
│   ├── DEPLOYMENT.md            # Deployment guide
│   ├── ROADMAP.md               # Project phases & timeline
│   ├── PACKAGES.md              # Package reference guide
│   └── adr/                     # Architecture Decision Records
│       ├── README.md            # ADR index
│       ├── 001-graphql-over-rest.md
│       ├── 002-monorepo-structure.md
│       ├── 003-rescript-relay.md
│       └── 004-sqlite-database.md
├── packages/                    # Shared packages
│   ├── core/                    # ✅ Utilities & helpers (ReScript)
│   ├── graphql-schema/          # 📋 GraphQL schema & types (TypeScript + Pothos)
│   ├── auth/                    # 📋 Authentication logic (ReScript)
│   ├── ui/                      # 📋 Shared React components (ReScript)
│   └── graphql-client/          # 📋 Relay client config (ReScript)
└── apps/                        # Applications
    ├── api/                     # ✅ GraphQL server (TypeScript)
    ├── admin/                   # ✅ Admin panel (React Admin)
    ├── web/                     # 📋 SSR server (ReScript)
    └── mobile/                  # 📋 React Native app (future)

Legend: ✅ Exists | 📋 Planned
```

## Quick Start

### Prerequisites

- **Node.js:** >= 18.x
- **pnpm:** 10.22.0 (enforced by packageManager field)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd monorepo

# Install dependencies
pnpm install

# Build all packages
pnpm build
```

### Development

```bash
# Watch mode - rebuilds on file changes
pnpm dev

# Build all ReScript packages
pnpm res:build

# Clean build artifacts
pnpm clean
```

### Running Applications

```bash
# Start GraphQL API
pnpm api:dev         # or: cd apps/api && pnpm dev

# Start Admin Panel
pnpm admin:dev       # or: cd apps/admin && pnpm dev

# Start SSR web server (Coming Soon)
cd apps/web && pnpm start
```

## Documentation

### Essential Reading

- **[Architecture Guide](./docs/ARCHITECTURE.md)** - System design and package relationships
- **[Development Guide](./docs/DEVELOPMENT.md)** - Setup, workflows, and conventions
- **[GraphQL Schema](./docs/GRAPHQL_SCHEMA.md)** - API design and schema conventions
- **[Roadmap](./docs/ROADMAP.md)** - Project phases and timeline

### Deep Dives

- **[Database Design](./docs/DATABASE.md)** - SQLite schema and migrations
- **[Package Reference](./docs/PACKAGES.md)** - Detailed package documentation
- **[Deployment Guide](./docs/DEPLOYMENT.md)** - Deployment strategies

### Architecture Decisions

All major architectural decisions are documented as ADRs (Architecture Decision Records):

- **[ADR Index](./docs/adr/README.md)** - List of all decisions
- **[ADR-001: GraphQL over REST](./docs/adr/001-graphql-over-rest.md)** - Why GraphQL
- **[ADR-002: Monorepo Structure](./docs/adr/002-monorepo-structure.md)** - Package organization
- **[ADR-003: ReScript Relay](./docs/adr/003-rescript-relay.md)** - Client library choice (web/mobile)
- **[ADR-004: SQLite Database](./docs/adr/004-sqlite-database.md)** - Database selection
- **[ADR-005: Code-First Schema with Pothos](./docs/adr/005-code-first-pothos-schema.md)** - Schema builder choice
- **[ADR-006: React Admin without ReScript](./docs/adr/006-react-admin-without-rescript.md)** - Admin panel approach

## Commands Reference

### Monorepo-Wide

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all dependencies |
| `pnpm build` | Build all packages and apps |
| `pnpm dev` | Watch mode for all ReScript packages |
| `pnpm clean` | Clean all build artifacts |
| `pnpm res:build` | Alias for `pnpm build` |

### Package-Specific

When working in a specific package (e.g., `packages/core`):

| Command | Description |
|---------|-------------|
| `pnpm res:build` | Build current package |
| `pnpm res:dev` | Watch mode for current package |
| `pnpm res:clean` | Clean current package artifacts |

### GraphQL (Coming in Phase 1)

| Command | Description |
|---------|-------------|
| `pnpm schema:generate` | Generate SDL from Pothos schema |
| `pnpm relay:compiler` | Compile Relay queries |
| `pnpm graphql:watch` | Watch schema changes |

## Contributing

### Workflow

1. Read [DEVELOPMENT.md](./docs/DEVELOPMENT.md) for setup instructions
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make changes following the project conventions
4. Ensure all packages build: `pnpm build`
5. Submit a pull request

### Code Style

- **ReScript:** Follow official [ReScript style guide](https://rescript-lang.org/docs/manual/latest/overview)
- **Naming:** Use descriptive, camelCase names for functions and variables
- **Types:** Always provide explicit type annotations for public APIs
- **Comments:** Use `//` for inline comments, `/** */` for documentation

### Commit Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(api): add user authentication endpoint
fix(web): resolve SSR hydration issue
docs: update architecture documentation
chore(deps): upgrade rescript to v12.0.0
```

## Project Phases

### Phase 1: Foundation (Current)
- ✅ Documentation structure
- GraphQL API with Pothos (code-first, Relay-compliant)
- SQLite database setup
- Core shared packages

### Phase 2: Web Application
- SSR server setup
- Client app with rescript-relay (public portfolio)
- React Admin panel with custom data provider

### Phase 3: Enhanced Features
- Resume PDF generation
- Advanced admin features
- File uploads
- Search functionality

### Phase 4: Mobile Support
- React Native app setup
- Shared component migration
- Mobile-specific features
- Offline support

See [ROADMAP.md](./docs/ROADMAP.md) for detailed timeline and milestones.

## Key Design Decisions

### Why GraphQL?
- **Multi-platform support** - Same API for web and mobile
- **Type safety** - Generated types from schema
- **Flexible querying** - Clients request exactly what they need
- See [ADR-001](./docs/adr/001-graphql-over-rest.md) for full rationale

### Why Pothos for GraphQL Schema?
- **Code-first approach** - Schema generated from TypeScript code
- **Automatic Relay compliance** - Built-in support for Relay patterns
- **Type safety** - TypeScript types ensure schema correctness
- **No subscriptions initially** - Start simple, add later if needed
- See [ADR-005](./docs/adr/005-code-first-pothos-schema.md) for full rationale

### Why React Admin?
- **Rapid development** - CRUD scaffolding out of the box
- **Mature framework** - Battle-tested in production
- **Custom data provider** - Connects to our GraphQL API
- **No ReScript bindings needed** - Simplicity over stack purity
- See [ADR-006](./docs/adr/006-react-admin-without-rescript.md) for full rationale

### Why Monorepo?
- **Code sharing** - Packages shared across apps
- **Atomic changes** - Update multiple apps in one PR
- **Type safety** - Cross-package type checking
- See [ADR-002](./docs/adr/002-monorepo-structure.md) for full rationale

### Why ReScript for Clients?
- **Type safety** - Catch errors at compile time
- **Performance** - Compiles to optimized JavaScript
- **React integration** - First-class React support
- **rescript-relay** - Best-in-class GraphQL client
- **Functional programming** - Immutability by default

## License

[Choose appropriate license]

## Support

For questions or issues:
- Open an issue on GitHub
- Check existing documentation in `/docs`
- Review Architecture Decision Records in `/docs/adr`

---

**Last Updated:** 2025-11-17
**Status:** Phase 1 - Planning & Documentation
