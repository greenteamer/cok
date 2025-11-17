# Package Reference Guide

> Detailed documentation for all packages in the monorepo

**Last Updated:** 2025-11-17

## Table of Contents

- [Overview](#overview)
- [Core Packages](#core-packages)
  - [@coreofkeen/core](#coreofkeencore)
  - [@coreofkeen/graphql-schema](#coreofkeengraphql-schema)
  - [@coreofkeen/auth](#coreofkeenauth)
  - [@coreofkeen/ui](#coreofkeenui)
  - [@coreofkeen/graphql-client](#coreofkeengraphql-client)
- [Package Development](#package-development)
- [Inter-Package Dependencies](#inter-package-dependencies)

## Overview

The monorepo contains **5 core packages** that provide shared functionality across all applications:

```
packages/
├── core/              # Utilities and helpers
├── graphql-schema/    # GraphQL schema and types
├── auth/              # Authentication logic
├── ui/                # Shared React components
└── graphql-client/    # Relay client configuration
```

### Package Status

| Package | Status | Version | Dependencies |
|---------|--------|---------|--------------|
| `@coreofkeen/core` | ✅ Exists | 0.1.0 | None |
| `@coreofkeen/graphql-schema` | 📋 Planned | - | core |
| `@coreofkeen/auth` | 📋 Planned | - | core, graphql-schema |
| `@coreofkeen/ui` | 📋 Planned | - | core, graphql-schema |
| `@coreofkeen/graphql-client` | 📋 Planned | - | core, auth |

---

## Core Packages

## @coreofkeen/core

**Status:** ✅ Exists
**Location:** `packages/core/`
**Version:** 0.1.0

### Purpose

Foundation package providing utilities and helper functions used across all packages and applications.

### Exports

```rescript
// packages/core/src/Index.res

// Basic utilities
let version: string
let hello: string => string

// Array utilities (planned)
module Array = {
  let sum: array<int> => int
  let product: array<int> => int
  let isEmpty: array<'a> => bool
  let partition: (array<'a>, 'a => bool) => (array<'a>, array<'a>)
}

// String utilities (planned)
module String = {
  let isEmpty: string => bool
  let capitalize: string => string
  let truncate: (string, int) => string
  let slugify: string => string
}

// Result utilities (planned)
module Result = {
  let mapError: (result<'a, 'e1>, 'e1 => 'e2) => result<'a, 'e2>
  let toOption: result<'a, 'e> => option<'a>
  let fromOption: (option<'a>, 'e) => result<'a, 'e>
}

// Promise utilities (planned)
module Promise = {
  let delay: int => promise<unit>
  let timeout: (promise<'a>, int) => promise<result<'a, string>>
  let retry: (unit => promise<'a>, int) => promise<'a>
}
```

### Installation

```bash
cd my-package
pnpm add @coreofkeen/core@workspace:*
```

```json
// rescript.json
{
  "bs-dependencies": [
    "@coreofkeen/core"
  ]
}
```

### Usage

```rescript
// Using in another package or app
open Core

let numbers = [1, 2, 3, 4, 5]
let total = Array.sum(numbers)  // 15

let text = "hello world"
let slug = String.slugify(text)  // "hello-world"
```

### Development

```bash
cd packages/core

# Build
pnpm res:build

# Watch mode
pnpm res:dev

# Clean
pnpm res:clean
```

---

## @coreofkeen/graphql-schema

**Status:** 📋 Planned
**Location:** `packages/graphql-schema/`
**Dependencies:** `@coreofkeen/core`

### Purpose

Single source of truth for GraphQL schema definition and type generation. Provides:
- GraphQL SDL schema
- Generated ReScript types
- Type converters
- Custom scalars

### Structure

```
packages/graphql-schema/
├── src/
│   ├── Schema.res          # Main exports
│   ├── Types.res           # ReScript type definitions
│   ├── Scalars.res         # Custom scalars (DateTime, JSON)
│   ├── Enums.res           # Enum types
│   ├── Generated.res       # Auto-generated from SDL
│   └── Converters.res      # Type converters (GraphQL ↔ ReScript)
├── schema.graphql          # GraphQL SDL
├── codegen.yml             # GraphQL codegen config
├── package.json
└── rescript.json
```

### Exports

```rescript
// packages/graphql-schema/src/Types.res

type role = [#USER | #ADMIN]

type postStatus = [#DRAFT | #PUBLISHED | #ARCHIVED]

type user = {
  id: string,
  name: string,
  email: string,
  role: role,
  createdAt: Js.Date.t,
  updatedAt: Js.Date.t,
}

type post = {
  id: string,
  title: string,
  content: string,
  excerpt: option<string>,
  status: postStatus,
  authorId: string,
  createdAt: Js.Date.t,
  updatedAt: Js.Date.t,
  publishedAt: option<Js.Date.t>,
}

type resume = {
  id: string,
  userId: string,
  pdfUrl: option<string>,
  data: Js.Json.t,
  createdAt: Js.Date.t,
  updatedAt: Js.Date.t,
}

// Input types
type createPostInput = {
  title: string,
  content: string,
  excerpt: option<string>,
  status: postStatus,
}

type updatePostInput = {
  title: option<string>,
  content: option<string>,
  excerpt: option<string>,
  status: option<postStatus>,
}
```

```rescript
// packages/graphql-schema/src/Scalars.res

module DateTime = {
  type t = Js.Date.t

  let serialize: t => string
  let parseValue: string => result<t, string>
  let parseLiteral: Graphql.ast => result<t, string>
}

module JSON = {
  type t = Js.Json.t

  let serialize: t => Js.Json.t
  let parseValue: Js.Json.t => result<t, string>
}
```

### Usage

```rescript
// In API resolvers
open GraphQLSchema.Types

let createPost = (parent, args: createPostInput, context) => {
  // args is type-safe!
  Database.insertPost(context.db, {
    title: args.title,
    content: args.content,
    authorId: context.user.id,
  })
}
```

```rescript
// In React components
open GraphQLSchema.Types

@react.component
let make = (~post: post) => {
  <div>
    <h1>{React.string(post.title)}</h1>
    <p>{React.string(post.content)}</p>
  </div>
}
```

---

## @coreofkeen/auth

**Status:** 📋 Planned
**Location:** `packages/auth/`
**Dependencies:** `@coreofkeen/core`, `@coreofkeen/graphql-schema`

### Purpose

Shared authentication and authorization logic for API and web servers.

### Structure

```
packages/auth/
├── src/
│   ├── Auth.res           # Main exports
│   ├── JWT.res            # JWT creation/validation
│   ├── Password.res       # Password hashing (bcrypt)
│   ├── Session.res        # Session management
│   ├── Middleware.res     # Auth middleware
│   └── Context.res        # Auth context types
├── package.json
└── rescript.json
```

### Exports

```rescript
// packages/auth/src/Auth.res

type authContext = {
  userId: option<string>,
  user: option<GraphQLSchema.Types.user>,
  isAuthenticated: bool,
  isAdmin: bool,
}

// JWT operations
module JWT = {
  type payload = {
    userId: string,
    role: GraphQLSchema.Types.role,
    exp: int,
  }

  let create: (string, GraphQLSchema.Types.role) => promise<string>
  let verify: string => promise<result<payload, string>>
  let decode: string => option<payload>
}

// Password operations
module Password = {
  let hash: string => promise<string>
  let verify: (string, string) => promise<bool>
  let validate: string => result<unit, string>  // Min length, etc.
}

// Session operations
module Session = {
  type t = {
    id: string,
    userId: string,
    token: string,
    expiresAt: Js.Date.t,
  }

  let create: (Database.t, string) => promise<t>
  let get: (Database.t, string) => promise<option<t>>
  let delete: (Database.t, string) => promise<unit>
  let cleanup: Database.t => promise<unit>  // Remove expired sessions
}

// Auth helpers
let requireAuth: authContext => result<authContext, string>
let requireAdmin: authContext => result<authContext, string>
let extractToken: Request.t => option<string>
```

### Usage

**In API server:**

```rescript
// Create GraphQL context with auth
let createContext = async (req) => {
  let token = Auth.extractToken(req)

  let authContext = switch token {
  | None => Auth.emptyContext()
  | Some(token) => {
      let payload = await JWT.verify(token)
      switch payload {
      | Ok(payload) => {
          let user = await Database.getUserById(db, payload.userId)
          Auth.createContext(~user, ~payload, ())
        }
      | Error(_) => Auth.emptyContext()
      }
    }
  }

  {
    db: db,
    auth: authContext,
  }
}

// In resolvers
let deletePost = (parent, args, context) => {
  let auth = context.auth->Auth.requireAdmin
  switch auth {
  | Error(err) => raise(GraphQLError(err))
  | Ok(_) => Database.deletePost(context.db, args.id)
  }
}
```

**In web server:**

```rescript
// Auth middleware for Express
let authMiddleware = (req, res, next) => {
  let token = Auth.extractToken(req)
  req["auth"] = Auth.verifyToken(token)
  next()
}

app->use(authMiddleware)
```

---

## @coreofkeen/ui

**Status:** 📋 Planned
**Location:** `packages/ui/`
**Dependencies:** `@coreofkeen/core`, `@coreofkeen/graphql-schema`, `react`, `rescript-relay`

### Purpose

Shared React components and GraphQL fragments for web and mobile apps.

### Structure

```
packages/ui/
├── src/
│   ├── Index.res
│   ├── components/
│   │   ├── Button.res
│   │   ├── Input.res
│   │   ├── Card.res
│   │   ├── Layout.res
│   │   ├── PostCard.res      # With fragment
│   │   ├── UserCard.res      # With fragment
│   │   └── ResumeView.res    # With fragment
│   ├── fragments/
│   │   ├── PostFragment.res
│   │   ├── UserFragment.res
│   │   └── ResumeFragment.res
│   ├── styles/
│   │   ├── Theme.res
│   │   └── Colors.res
│   └── utils/
│       └── Format.res         # Date/time formatting
├── package.json
└── rescript.json
```

### Exports

```rescript
// packages/ui/src/components/Button.res

type variant = [#primary | #secondary | #danger]
type size = [#small | #medium | #large]

@react.component
let make = (
  ~children,
  ~onClick=?,
  ~variant=#primary,
  ~size=#medium,
  ~disabled=false,
) => {
  <button
    onClick=?{onClick}
    disabled
    className={`btn btn-${variantToString(variant)} btn-${sizeToString(size)}`}>
    {children}
  </button>
}
```

```rescript
// packages/ui/src/components/PostCard.res

// Co-located fragment
module Fragment = %relay(`
  fragment PostCard_post on Post {
    id
    title
    excerpt
    createdAt
    author {
      name
      id
    }
  }
`)

@react.component
let make = (~post) => {
  let post = Fragment.use(post)

  <Card>
    <h3>{React.string(post.title)}</h3>
    <p>{React.string(post.excerpt->Option.getOr(""))}</p>
    <small>
      {React.string(`By ${post.author.name} on `)}
      {React.string(Format.date(post.createdAt))}
    </small>
  </Card>
}
```

### Usage

**In web app:**

```rescript
// apps/web/src/client/routes/Home.res
open UI

module Query = %relay(`
  query HomeQuery {
    posts {
      id
      ...PostCard_post
    }
  }
`)

@react.component
let make = () => {
  let {posts} = Query.use(~variables=(), ())

  <Layout>
    <h1>{React.string("Posts")}</h1>
    {posts
    ->Array.map(post =>
      <PostCard key={post.id} post />
    )
    ->React.array}
  </Layout>
}
```

**In mobile app:**

```rescript
// apps/mobile/src/screens/HomeScreen.res
open UI

// Same PostCard component works!
@react.component
let make = () => {
  let {posts} = Query.use(~variables=(), ())

  <ScrollView>
    {posts
    ->Array.map(post =>
      <PostCard key={post.id} post />
    )
    ->React.array}
  </ScrollView>
}
```

---

## @coreofkeen/graphql-client

**Status:** 📋 Planned
**Location:** `packages/graphql-client/`
**Dependencies:** `@coreofkeen/core`, `@coreofkeen/auth`, `rescript-relay`

### Purpose

Relay client configuration and setup for web and mobile apps.

### Structure

```
packages/graphql-client/
├── src/
│   ├── Client.res         # Main exports
│   ├── Environment.res    # Relay environment factory
│   ├── Network.res        # Network layer with auth
│   ├── Store.res          # Store configuration
│   └── Links.res          # Auth link, error link
├── package.json
└── rescript.json
```

### Exports

```rescript
// packages/graphql-client/src/Client.res

type config = {
  apiUrl: string,
  getToken: unit => option<string>,
  onError: option<string => unit>,
}

// Create Relay environment
let makeEnvironment: config => RelayRuntime.Environment.t

// Create network layer with auth
let makeNetwork: config => RelayRuntime.Network.t

// Auth link (adds token to headers)
let makeAuthLink: (unit => option<string>) => RelayRuntime.Network.link

// Error link (handles GraphQL errors)
let makeErrorLink: (option<string => unit>) => RelayRuntime.Network.link
```

### Usage

**In web app:**

```rescript
// apps/web/src/client/App.res

let environment = GraphQLClient.makeEnvironment({
  apiUrl: "http://localhost:4000/graphql",
  getToken: () => LocalStorage.getItem("auth_token"),
  onError: Some(err => Console.error(err)),
})

@react.component
let make = () => {
  <RescriptRelay.Context.Provider environment>
    <Router />
  </RescriptRelay.Context.Provider>
}
```

**In mobile app:**

```rescript
// apps/mobile/src/relay/Environment.res

let environment = GraphQLClient.makeEnvironment({
  apiUrl: "https://api.example.com/graphql",
  getToken: () => AsyncStorage.getItem("auth_token"),
  onError: Some(err => Console.error(err)),
})
```

---

## Package Development

### Creating a New Package

See [Development Guide - Creating a New Package](./DEVELOPMENT.md#creating-a-new-package) for detailed instructions.

**Quick reference:**

```bash
# 1. Create directory
mkdir -p packages/my-package/src

# 2. Add package.json and rescript.json

# 3. Create source files

# 4. Build
cd packages/my-package
pnpm res:build
```

### Publishing Packages (Future)

**Currently:** All packages are workspace-internal

**Future:** May publish to npm for external use

```bash
# Publish to npm (future)
cd packages/my-package
pnpm publish --access public
```

---

## Inter-Package Dependencies

### Dependency Graph

```
@coreofkeen/core (no dependencies)
    ↑
    ├── @coreofkeen/graphql-schema
    │       ↑
    │       ├── @coreofkeen/auth
    │       │       ↑
    │       │       └── @coreofkeen/graphql-client
    │       │
    │       └── @coreofkeen/ui
    │
    └── @coreofkeen/graphql-client
```

### Adding Package Dependencies

**In package.json:**

```json
{
  "dependencies": {
    "@coreofkeen/core": "workspace:*",
    "@coreofkeen/graphql-schema": "workspace:*"
  }
}
```

**In rescript.json:**

```json
{
  "bs-dependencies": [
    "@rescript/core",
    "@coreofkeen/core",
    "@coreofkeen/graphql-schema"
  ]
}
```

### Avoiding Circular Dependencies

**Rule:** Packages should form a Directed Acyclic Graph (DAG)

**Bad:**
```
A → B → C → A  (circular!)
```

**Good:**
```
A → B → C
└────────┘
```

**If you need shared types:**
- Put them in `@coreofkeen/core` or `@coreofkeen/graphql-schema`
- Or create a separate `@coreofkeen/types` package

---

## Related Documentation

- [Architecture Guide](./ARCHITECTURE.md) - System architecture
- [Development Guide](./DEVELOPMENT.md) - Development workflow
- [GraphQL Schema Guide](./GRAPHQL_SCHEMA.md) - GraphQL conventions

---

**Package List:** 5 packages (1 exists, 4 planned)
**Total Workspace Packages:** All packages use `workspace:*` versioning
