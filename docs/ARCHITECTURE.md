# Architecture Documentation

> Comprehensive guide to the Core of Keen monorepo architecture

**Status:** Living Document
**Last Updated:** 2025-11-17

## TL;DR (AI Quick Reference)

**What:** GraphQL-first monorepo for web/mobile portfolio + blog
**Stack:** ReScript 12 (clients) + TypeScript (API) + SQLite
**Architecture:** Pothos (code-first GraphQL) → rescript-relay (type-safe client)
**Key Pattern:** Fragment co-location, package-based modularity, progressive extraction
**Packages:** core, graphql-schema, auth, ui, graphql-client (shared utilities)
**Apps:** api (GraphQL Yoga), web (SSR + React Admin), mobile (future)

**Quick Links:**
- High-level diagram: L38-110
- Tech stack table: L130-145
- Package structure: L147-295
- Data flow: L425-513
- Design patterns: L715-810

**See Full Doc:** Details start at line 20

---

## Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Package Architecture](#package-architecture)
- [Application Architecture](#application-architecture)
- [Data Flow](#data-flow)
- [Authentication & Authorization](#authentication--authorization)
- [Type Safety Strategy](#type-safety-strategy)
- [Build System](#build-system)
- [Key Design Patterns](#key-design-patterns)

## Overview

Core of Keen follows a **GraphQL-first, monorepo architecture** with a **pragmatic mixed stack** (ReScript + TypeScript). The system is designed for:

- **Type safety** across the entire stack
- **Code sharing** between web and mobile platforms
- **Single API** serving multiple clients (web, admin, mobile)
- **Easy extraction** of services as they grow

### Core Principles

1. **Type Safety First** - Leverage type systems (ReScript + TypeScript) throughout
2. **Code-First Schema** - GraphQL schema generated from Pothos (TypeScript)
3. **Package-Based Modularity** - Shared logic as packages
4. **Progressive Extraction** - Start simple, extract when needed
5. **Multi-Platform Ready** - Design for web and mobile from day 1
6. **Pragmatic Tool Choice** - Use best-in-class tools in their native languages

## System Architecture

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      Client Layer                             │
│  ┌────────────────┐              ┌────────────────┐          │
│  │   Web Client   │              │  React Admin   │          │
│  │   (ReScript)   │              │    (JS/TS)     │          │
│  │                │              │                │          │
│  │  SSR Server    │              │  SPA (inside   │          │
│  │  Port: 3000    │              │  SSR or sep)   │          │
│  │                │              │                │          │
│  │  rescript-     │              │  Custom Data   │          │
│  │  relay         │              │  Provider      │          │
│  │                │              │                │          │
│  └────────┬───────┘              └────────┬───────┘          │
│           │                               │                  │
│           │    Both use same GraphQL API  │                  │
│           └───────────────┬───────────────┘                  │
└───────────────────────────┼───────────────────────────────────┘
                            │
                            │ GraphQL over HTTP
                            │
┌───────────────────────────▼───────────────────────────────────┐
│                      API Layer                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              GraphQL API Server                          │  │
│  │              (GraphQL Yoga + Pothos)                     │  │
│  │              Port: 4000                                  │  │
│  │              Language: TypeScript                        │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────┐    │  │
│  │  │         Pothos Schema Builder                   │    │  │
│  │  │  - Code-first schema (TypeScript)              │    │  │
│  │  │  - Relay-compliant (Node, connections)         │    │  │
│  │  │  - Type-safe schema building                   │    │  │
│  │  │  - Exports SDL for rescript-relay              │    │  │
│  │  │  - No subscriptions initially                  │    │  │
│  │  └────────────────────────────────────────────────┘    │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────┐    │  │
│  │  │              Resolvers                          │    │  │
│  │  │  - Query resolvers (co-located with types)     │    │  │
│  │  │  - Mutation resolvers                          │    │  │
│  │  │  - Field resolvers                             │    │  │
│  │  └────────────────────────────────────────────────┘    │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────┐    │  │
│  │  │            Context Layer                        │    │  │
│  │  │  - Authentication (JWT)                        │    │  │
│  │  │  - Database connection                         │    │  │
│  │  │  - User session                                │    │  │
│  │  └────────────────────────────────────────────────┘    │  │
│  └───────────────────────┬─────────────────────────────────┘  │
│                          │                                     │
│  ┌───────────────────────▼─────────────────────────────────┐  │
│  │                  Data Layer                              │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────┐    │  │
│  │  │              SQLite Database                    │    │  │
│  │  │              (better-sqlite3)                   │    │  │
│  │  │                                                 │    │  │
│  │  │  Tables:                                        │    │  │
│  │  │  - users                                        │    │  │
│  │  │  - posts                                        │    │  │
│  │  │  - resumes                                      │    │  │
│  │  │  - sessions                                     │    │  │
│  │  └────────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    Shared Packages                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │graphql-schema│  │     auth     │  │     core     │          │
│  │ (TypeScript) │  │ (ReScript)   │  │ (ReScript)   │          │
│  │              │  │              │  │              │          │
│  │ Pothos schema│  │ JWT logic    │  │ Utilities    │          │
│  │ Exports SDL  │  │ Session mgmt │  │ Helpers      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐                            │
│  │      ui      │  │graphql-client│                            │
│  │ (ReScript)   │  │ (ReScript)   │                            │
│  │              │  │              │                            │
│  │ Components   │  │ Relay config │                            │
│  │ Fragments    │  │ Environment  │                            │
│  └──────────────┘  └──────────────┘                            │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Language - Clients** | ReScript 12.0.0-rc.4 | Type-safe functional programming (web/mobile) |
| **Language - Server** | TypeScript | Type-safe server code (GraphQL API) |
| **Language - Admin** | JavaScript/TypeScript | Admin panel (React Admin) |
| **Package Manager** | pnpm 10.22.0 | Efficient monorepo management |
| **API** | GraphQL Yoga + Pothos | Modern GraphQL server + code-first schema builder |
| **Database** | better-sqlite3 | Fast, embedded SQL database |
| **Client (Web/Mobile)** | rescript-relay | Type-safe GraphQL client (Relay) |
| **Admin Client** | React Admin | Mature admin framework with custom data provider |
| **UI - Web** | React 18+ | Web UI framework |
| **UI - Mobile** | React Native | Mobile UI framework |
| **SSR** | Express | HTTP server for SSR |
| **Build** | ReScript Compiler + tsc | Fast incremental compilation |

## Package Architecture

### Package Dependency Graph

```
apps/web ────────────────┐
apps/mobile ─────────────┤
apps/api ────────────────┼──→ packages/graphql-schema
                         │
                         ├──→ packages/auth
                         │
                         ├──→ packages/core
                         │
apps/web ────────────────┼──→ packages/ui
apps/mobile ─────────────┤
                         │
apps/web ────────────────┴──→ packages/graphql-client
apps/mobile ─────────────┘
```

### Package Responsibilities

#### 1. **packages/core**
**Status:** ✅ Exists
**Purpose:** Foundation utilities and helpers

```
@coreofkeen/core/
├── src/
│   ├── Index.res          # Main exports
│   ├── Array.res          # Array utilities
│   ├── String.res         # String utilities
│   ├── Result.res         # Result helpers
│   └── Promise.res        # Promise utilities
└── package.json
```

**Exports:**
- Utility functions (array, string, result helpers)
- Common type definitions
- Helper functions used across all packages

**Dependencies:** None (foundation package)

#### 2. **packages/graphql-schema**
**Status:** 📋 Planned
**Purpose:** GraphQL schema definition with Pothos (code-first, TypeScript)

```
@coreofkeen/graphql-schema/
├── src/
│   ├── index.ts           # Main schema exports
│   ├── builder.ts         # Pothos SchemaBuilder setup
│   ├── types/             # Type definitions
│   │   ├── User.ts        # User type and resolvers
│   │   ├── Post.ts        # Post type and resolvers
│   │   └── Resume.ts      # Resume type and resolvers
│   ├── schema.ts          # Generated executable schema
│   └── scalars.ts         # Custom scalars (DateTime, JSON)
├── schema.graphql         # Exported SDL (for rescript-relay)
├── package.json
└── tsconfig.json
```

**Exports:**
- Executable GraphQL schema (Pothos-generated)
- SDL export for rescript-relay
- Type-safe schema builder
- Automatic Relay compliance (Node interface, connections)
- Validation helpers

**Dependencies:** `@coreofkeen/core`

#### 3. **packages/auth**
**Status:** 📋 Planned
**Purpose:** Authentication and authorization logic

```
@coreofkeen/auth/
├── src/
│   ├── Auth.res           # Main auth exports
│   ├── JWT.res            # JWT creation/validation
│   ├── Session.res        # Session management
│   ├── Password.res       # Password hashing
│   ├── Middleware.res     # Auth middleware
│   └── Context.res        # Auth context types
└── package.json
```

**Exports:**
- JWT token creation/validation
- Session management
- Password hashing (bcrypt)
- Auth middleware for GraphQL/Express
- Auth context types

**Dependencies:** `@coreofkeen/core`, `@coreofkeen/graphql-schema`

#### 4. **packages/ui**
**Status:** 📋 Planned
**Purpose:** Shared React components and GraphQL fragments

```
@coreofkeen/ui/
├── src/
│   ├── components/
│   │   ├── Button.res
│   │   ├── Input.res
│   │   ├── Card.res
│   │   ├── PostCard.res
│   │   └── ResumeView.res
│   ├── fragments/
│   │   ├── PostFragment.res
│   │   ├── UserFragment.res
│   │   └── ResumeFragment.res
│   └── styles/
│       └── Theme.res
└── package.json
```

**Exports:**
- Reusable React components
- Co-located GraphQL fragments
- Theme configuration
- React Native compatible components

**Dependencies:** `@coreofkeen/core`, `@coreofkeen/graphql-schema`, `react`, `rescript-relay`

#### 5. **packages/graphql-client**
**Status:** 📋 Planned
**Purpose:** Relay client configuration and setup

```
@coreofkeen/graphql-client/
├── src/
│   ├── Environment.res    # Relay environment
│   ├── Network.res        # Network layer config
│   ├── Links.res          # Auth links, error handling
│   └── Cache.res          # Cache policies
└── package.json
```

**Exports:**
- Relay environment factory
- Network layer with auth
- Error handling
- Cache configuration

**Dependencies:** `@coreofkeen/core`, `@coreofkeen/auth`, `rescript-relay`

## Application Architecture

### apps/api - GraphQL Server (TypeScript + Pothos)

```
apps/api/
├── src/
│   ├── server.ts              # Main server entry (GraphQL Yoga)
│   ├── schema/                # Pothos schema (code-first)
│   │   ├── index.ts           # Schema builder & config
│   │   ├── types/             # Type definitions with resolvers
│   │   │   ├── User.ts        # User type + field resolvers
│   │   │   ├── Post.ts        # Post type + field resolvers
│   │   │   └── Resume.ts      # Resume type + field resolvers
│   │   ├── queries.ts         # Query root
│   │   ├── mutations.ts       # Mutation root
│   │   └── scalars.ts         # Custom scalars
│   │
│   ├── context.ts             # Context creation (auth, db)
│   │
│   ├── db/                    # Database layer
│   │   ├── database.ts        # DB connection (better-sqlite3)
│   │   ├── migrations/        # SQL migrations
│   │   │   ├── 001_initial.sql
│   │   │   └── 002_add_resumes.sql
│   │   └── queries/           # SQL query builders
│   │       ├── users.ts
│   │       ├── posts.ts
│   │       └── resumes.ts
│   │
│   └── utils/
│       ├── validation.ts      # Input validation
│       └── files.ts           # File upload handling
│
├── schema.graphql             # Exported SDL (for rescript-relay)
├── package.json
└── tsconfig.json
```

**Key Features:**
- GraphQL Yoga + Pothos (code-first, type-safe)
- Relay-compliant schema (Node interface, connections)
- SQLite database with better-sqlite3
- TypeScript throughout for type safety
- Auth context integration
- File upload support
- **No subscriptions initially** (can add later)
- SDL export for rescript-relay consumption

### apps/web - SSR Server

```
apps/web/
├── src/
│   ├── server.res             # Express server
│   ├── app.res                # App configuration
│   │
│   ├── client/                # Public client routes
│   │   ├── routes/
│   │   │   ├── Home.res       # Home page
│   │   │   ├── Posts.res      # Posts list
│   │   │   ├── Post.res       # Single post
│   │   │   └── Resume.res     # Resume page
│   │   ├── App.res            # Client app root
│   │   └── Router.res         # Client routing
│   │
│   ├── admin/                 # Admin panel (React Admin, JS/TS)
│   │   ├── index.tsx          # Admin app entry
│   │   ├── dataProvider.ts    # Custom GraphQL data provider
│   │   ├── resources/         # React Admin resources
│   │   │   ├── posts.tsx      # Posts CRUD
│   │   │   ├── users.tsx      # Users CRUD
│   │   │   └── resumes.tsx    # Resumes CRUD
│   │   └── authProvider.ts    # Auth integration
│   │
│   ├── ssr/                   # SSR logic
│   │   ├── Render.res         # SSR rendering
│   │   ├── Html.res           # HTML template
│   │   └── DataFetching.res   # Data prefetching
│   │
│   └── middleware/
│       ├── auth.res           # Auth middleware
│       ├── routing.res        # Route handling
│       └── error.res          # Error handling
│
└── package.json
```

**Routes:**
- `/` - Public client (SSR, ReScript + rescript-relay)
- `/posts` - Posts list (SSR)
- `/posts/:id` - Single post (SSR)
- `/resume` - Resume page (SSR)
- `/admin/*` - Admin panel (React Admin, JS/TS, SPA)

**Key Features:**
- **Client (Public):** Server-side rendering with ReScript + rescript-relay
- **Admin:** React Admin with custom GraphQL data provider (JavaScript/TypeScript)
- Auth middleware (shared between client and admin)
- Route-based code splitting

### apps/mobile - React Native (Future)

```
apps/mobile/
├── src/
│   ├── App.res                # App root
│   ├── screens/
│   │   ├── HomeScreen.res
│   │   ├── PostsScreen.res
│   │   ├── PostScreen.res
│   │   └── ResumeScreen.res
│   ├── navigation/
│   │   └── Navigator.res
│   └── relay/
│       └── Environment.res    # Mobile Relay env
│
├── ios/                       # iOS native code
├── android/                   # Android native code
└── package.json
```

**Shared Code:**
- All GraphQL queries/mutations
- All UI components from `packages/ui`
- All business logic from packages
- Auth logic from `packages/auth`

## Data Flow

### Query Flow (Read Operations)

```
1. Client Component
   ↓
   const {posts} = Query.usePosts()
   ↓
2. Relay Client
   ↓
   - Check normalized cache
   - If not cached, make network request
   ↓
3. GraphQL API
   ↓
   POST /graphql
   query { posts { id, title } }
   ↓
4. Resolver
   ↓
   Query.posts(parent, args, context) => {
     Database.getPosts(context.db)
   }
   ↓
5. Database
   ↓
   SELECT id, title FROM posts
   ↓
6. Response
   ↓
   { data: { posts: [...] } }
   ↓
7. Relay Client
   ↓
   - Normalize and cache response
   - Update component
   ↓
8. Component Re-renders
```

### Mutation Flow (Write Operations)

```
1. Client Component
   ↓
   CreatePostMutation.commit({
     title: "New Post",
     content: "..."
   })
   ↓
2. Optimistic Update (Optional)
   ↓
   - Update local cache immediately
   - Show optimistic UI
   ↓
3. Network Request
   ↓
   POST /graphql
   mutation { createPost(input: {...}) { id, title } }
   ↓
4. Auth Check
   ↓
   - Extract JWT from headers
   - Verify token
   - Create context with user info
   ↓
5. Resolver
   ↓
   Mutation.createPost(parent, args, context) => {
     if (!context.user) throw "Unauthorized"
     Database.insertPost(context.db, args.input)
   }
   ↓
6. Database
   ↓
   INSERT INTO posts (title, content, author_id)
   VALUES (?, ?, ?)
   ↓
7. Response
   ↓
   { data: { createPost: { id: "1", title: "..." } } }
   ↓
8. Relay Client
   ↓
   - Update normalized cache
   - Invalidate related queries
   - Update all affected components
```

## Authentication & Authorization

### Authentication Flow

```
┌─────────────────────────────────────────────┐
│              Authentication                  │
└─────────────────────────────────────────────┘

1. User Login Request
   ↓
   POST /graphql
   mutation { login(email, password) { token, user } }
   ↓
2. Password Verification
   ↓
   Auth.verifyPassword(password, hashedPassword)
   ↓
3. JWT Creation
   ↓
   JWT.create({ userId, role, exp })
   → "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   ↓
4. Client Storage
   ↓
   localStorage.setItem('auth_token', token)
   ↓
5. Subsequent Requests
   ↓
   Headers: { Authorization: "Bearer <token>" }
```

### Authorization Patterns

#### 1. **Context-Based Authorization**

```rescript
// In resolver
let deletePost = (parent, args, context) => {
  switch context.user {
  | None => Error("Unauthorized")
  | Some(user) =>
    if user.role != #Admin {
      Error("Forbidden")
    } else {
      Database.deletePost(context.db, args.id)
    }
  }
}
```

#### 2. **Field-Level Authorization**

```rescript
// User resolver - hide email from non-admins
let email = (user, args, context) => {
  switch context.user {
  | None => None
  | Some(currentUser) =>
    if currentUser.id == user.id || currentUser.role == #Admin {
      Some(user.email)
    } else {
      None
    }
  }
}
```

#### 3. **Directive-Based Authorization**

```graphql
type Post {
  id: ID!
  title: String!
  content: String!
  author: User!
  delete: Boolean! @auth(requires: ADMIN)
}
```

## Type Safety Strategy

### End-to-End Type Safety

```
┌─────────────────────────────────────────────┐
│         Type Safety Flow (Pothos)            │
└─────────────────────────────────────────────┘

1. Pothos Schema Builder (TypeScript)
   ↓
   builder.objectType('Post', {
     fields: (t) => ({
       id: t.exposeID('id'),
       title: t.exposeString('title'),
     })
   })
   ↓
2. Schema Generation
   ↓
   Pothos generates executable GraphQL schema
   → Exports SDL to schema.graphql
   ↓
3. Relay Compiler
   ↓
   Uses schema.graphql to generate types
   ↓
4. Database Queries (TypeScript)
   ↓
   interface Post {
     id: string;
     title: string;
   }
   ↓
5. Resolvers (Type-Checked)
   ↓
   const posts: () => Promise<Post[]>
   ↓
6. Client Queries (ReScript)
   ↓
   module PostsQuery = %relay(`
     query PostsListQuery {
       posts { id, title }
     }
   `)
   ↓
6. React Components
   ↓
   let {posts}: PostsListQuery.response = PostsQuery.use(...)
   // posts is fully typed!
```

### Type Safety Guarantees

- ✅ **Compile-time errors** if schema changes break code
- ✅ **No manual type casts** needed
- ✅ **Autocomplete** in editors (VSCode, etc.)
- ✅ **Refactoring safety** across entire stack
- ✅ **Runtime safety** (ReScript catches edge cases)

## Build System

### Build Pipeline

```
┌─────────────────────────────────────────────┐
│          Build Pipeline (Pothos)             │
└─────────────────────────────────────────────┘

1. Pothos Schema (TypeScript)
   ↓
   apps/api/src/schema/index.ts
   → Type-safe schema building
   ↓
2. Schema Export
   ↓
   Pothos generates executable schema
   → Exports to schema.graphql (SDL)
   ↓
3. Relay Compiler
   ↓
   relay-compiler --schema schema.graphql
   → Extracts queries from ReScript code
   → Generates typed query modules
   ↓
4. TypeScript Compilation (API)
   ↓
   tsc --build apps/api
   → Compiles TypeScript → JavaScript
   ↓
5. ReScript Compilation (Clients)
   ↓
   rescript build
   → Compiles .res → .res.js (ESM)
   → Type checking
   → Incremental compilation
   ↓
6. Bundle (if needed)
   ↓
   - Web: Vite/Webpack
   - Mobile: Metro bundler
   - Admin: Built with web or separate
```

### Development Workflow

```bash
# Terminal 1: Run API server (auto-reloads on changes)
cd apps/api && pnpm dev

# Terminal 2: Watch ReScript compilation
pnpm dev

# Terminal 3: Run web server
cd apps/web && pnpm start

# Pothos schema changes are picked up automatically
# SDL is exported on server start
```

## Key Design Patterns

### 1. **Package-First Design**

Always ask: "Should this be a package?"

**Create a package when:**
- Code is shared between 2+ apps
- Code has clear, well-defined responsibility
- Code benefits from independent versioning

**Examples:**
- ✅ Auth logic → `packages/auth`
- ✅ GraphQL schema → `packages/graphql-schema`
- ❌ App-specific routing → keep in `apps/web`

### 2. **Fragment Co-location**

Components define their own data requirements:

```rescript
// PostCard.res
module Fragment = %relay(`
  fragment PostCard_post on Post {
    id
    title
    createdAt
    author {
      name
    }
  }
`)

@react.component
let make = (~post) => {
  let post = Fragment.use(post)
  // Component has exactly the data it needs
}
```

**Benefits:**
- Components are self-contained
- No over-fetching
- Easy to refactor

### 3. **Context-Based Dependency Injection**

```rescript
// GraphQL context provides dependencies
type context = {
  db: Database.t,
  user: option<User.t>,
  // Add more as needed
}

// Resolvers receive context
let posts = (parent, args, context) => {
  Database.getPosts(context.db)
}
```

**Benefits:**
- Easy to test (mock context)
- Explicit dependencies
- Type-safe

### 4. **Result Type for Error Handling**

```rescript
// Use Result type instead of exceptions
let createPost: (context, input) => promise<result<post, error>>

// In resolvers
let result = await createPost(context, args.input)
switch result {
| Ok(post) => post
| Error(err) => raise(GraphQLError(err))
}
```

### 5. **Progressive Extraction**

Start with code in app, extract to package when needed:

```
Phase 1: Auth code in apps/web/src/auth.res
Phase 2: Auth code in apps/api/src/auth.res (duplicated)
Phase 3: Extract to packages/auth/ (shared)
```

## Related Documentation

- [Development Guide](./DEVELOPMENT.md) - Setup and workflows
- [GraphQL Schema Design](./GRAPHQL_SCHEMA.md) - Schema conventions
- [Database Schema](./DATABASE.md) - Database design
- [Package Reference](./PACKAGES.md) - Detailed package docs
- [ADR Index](./adr/README.md) - Architecture decisions

---

**Next:** [Development Guide →](./DEVELOPMENT.md)
