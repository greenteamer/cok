# Development Guide

> Complete guide for setting up and developing in the Core of Keen monorepo

**Last Updated:** 2025-11-17

## TL;DR (AI Quick Reference)

**Prerequisites:** Node.js 18+, pnpm 10.22.0, VSCode + rescript-vscode
**Setup:** `pnpm install` → `pnpm build` (builds all ReScript packages)
**Dev Commands:**
- `pnpm dev` - Watch mode for all packages
- `pnpm res:build` - Build all ReScript packages
- `npm run res:build` - Check compiler issues (per CLAUDE.md)
**Package Manager:** pnpm 10.22.0 (NOT npm/yarn)
**Build System:** ReScript v12 (incremental, in-source compilation)

**Quick Links:**
- Prerequisites: L21-51
- Initial setup: L53-97
- Dev workflow: L99-200
- Common tasks: L600-750
- Troubleshooting: L800+

**Common Tasks:**
- Add package: `pnpm add <pkg> --filter @coreofkeen/core`
- Build specific package: `cd packages/core && pnpm res:build`
- Clean build: `pnpm clean`

**See Full Doc:** Details start at line 20

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Initial Setup](#initial-setup)
- [Development Workflow](#development-workflow)
- [Project Structure](#project-structure)
- [Working with Packages](#working-with-packages)
- [Working with Apps](#working-with-apps)
- [GraphQL Development](#graphql-development)
- [Testing](#testing)
- [Code Style & Conventions](#code-style--conventions)
- [Troubleshooting](#troubleshooting)
- [Common Tasks](#common-tasks)

## Prerequisites

### Required Software

| Software | Version | Installation |
|----------|---------|--------------|
| **Node.js** | >= 18.x | [nodejs.org](https://nodejs.org/) |
| **pnpm** | 10.22.0 | `npm install -g pnpm@10.22.0` |
| **Git** | >= 2.x | [git-scm.com](https://git-scm.com/) |

### Recommended Editor

**VSCode** with extensions:
- `rescript-vscode` - ReScript language support
- `GraphQL.vscode-graphql` - GraphQL syntax highlighting
- `esbenp.prettier-vscode` - Code formatting
- `dbaeumer.vscode-eslint` - Linting

### Editor Configuration

```json
// .vscode/settings.json (recommended)
{
  "editor.formatOnSave": true,
  "rescript.settings.askToStartBuild": false,
  "rescript.settings.autoRunCodeAnalysis": true,
  "[rescript]": {
    "editor.defaultFormatter": "chenglou92.rescript-vscode"
  }
}
```

## Initial Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd monorepo
```

### 2. Install Dependencies

```bash
# Install all workspace dependencies
pnpm install
```

This will:
- Install root dependencies
- Install all package dependencies
- Link workspace packages together
- Run postinstall scripts

### 3. Build All Packages

```bash
# Build all ReScript packages
pnpm build
```

Expected output:
```
> @coreofkeen/core@0.1.0 res:build
> rescript

Build Complete
```

### 4. Verify Setup

```bash
# Check if everything is working
pnpm res:build

# Should see no errors
```

## Development Workflow

### Daily Workflow

```bash
# 1. Start development mode (watch all packages)
pnpm dev

# This runs in the background and rebuilds on file changes
# Keep this terminal open

# 2. In another terminal, start the API server (Phase 1+)
cd apps/api
pnpm start

# 3. In another terminal, start the web server (Phase 2+)
cd apps/web
pnpm start
```

### File Change → Rebuild Flow

```
1. Edit src/MyModule.res
   ↓
2. ReScript compiler detects change
   ↓
3. Incremental rebuild (< 100ms)
   ↓
4. MyModule.res.js updated
   ↓
5. Hot reload in browser (if configured)
```

### Monorepo Commands

#### Root-Level Commands

Run these from the monorepo root:

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all dependencies |
| `pnpm build` | Build all packages and apps |
| `pnpm dev` | Watch mode for all packages |
| `pnpm clean` | Clean all build artifacts |
| `pnpm -r <command>` | Run command in all packages |

**Examples:**
```bash
# Run tests in all packages
pnpm -r test

# Run build in all packages (same as pnpm build)
pnpm -r res:build

# Run clean in specific package
pnpm --filter @coreofkeen/core res:clean
```

#### Package-Level Commands

Run these inside a specific package:

| Command | Description |
|---------|-------------|
| `pnpm res:build` | Build current package |
| `pnpm res:dev` | Watch mode for current package |
| `pnpm res:clean` | Clean build artifacts |
| `pnpm test` | Run tests (when configured) |

**Example:**
```bash
cd packages/core
pnpm res:build    # Build only @coreofkeen/core
```

### Working with Multiple Packages

#### Scenario 1: Editing a Package

```bash
# Terminal 1: Watch the package
cd packages/auth
pnpm res:dev

# Terminal 2: Watch the app using it
cd apps/api
pnpm dev
```

#### Scenario 2: Cross-Package Changes

```bash
# Use root-level watch to rebuild all packages
pnpm dev

# All packages rebuild automatically when changed
```

## Project Structure

### Monorepo Layout

```
monorepo/
├── packages/              # Shared packages
│   ├── core/             # @coreofkeen/core
│   ├── graphql-schema/   # @coreofkeen/graphql-schema
│   ├── auth/             # @coreofkeen/auth
│   ├── ui/               # @coreofkeen/ui
│   └── graphql-client/   # @coreofkeen/graphql-client
│
├── apps/                 # Applications
│   ├── api/              # GraphQL API server
│   ├── web/              # SSR web server
│   └── mobile/           # React Native app (future)
│
├── docs/                 # Documentation
├── .github/              # GitHub workflows, templates
├── pnpm-workspace.yaml   # Workspace configuration
└── package.json          # Root package.json
```

### Package Structure Template

```
packages/<package-name>/
├── src/
│   ├── Index.res         # Main entry point
│   ├── Module1.res       # Feature modules
│   ├── Module2.res
│   └── __tests__/        # Tests (optional)
│       └── Module1_test.res
├── lib/                  # Build artifacts (gitignored)
│   └── bs/
├── rescript.json         # ReScript configuration
├── package.json          # Package metadata
└── README.md             # Package documentation
```

### App Structure Template

```
apps/<app-name>/
├── src/
│   ├── server.res        # Main entry (for servers)
│   ├── App.res           # App component (for clients)
│   └── ...               # App-specific code
├── lib/                  # Build artifacts (gitignored)
├── rescript.json         # ReScript configuration
├── package.json          # App metadata
└── README.md             # App documentation
```

## Working with Packages

### Creating a New Package

```bash
# 1. Create package directory
mkdir -p packages/my-package/src

# 2. Create package.json
cd packages/my-package
```

**package.json template:**
```json
{
  "name": "@coreofkeen/my-package",
  "version": "0.1.0",
  "type": "module",
  "main": "./src/Index.res.js",
  "scripts": {
    "res:build": "rescript",
    "res:dev": "rescript -w",
    "res:clean": "rescript clean"
  },
  "devDependencies": {
    "rescript": "12.0.0-rc.4"
  },
  "dependencies": {
    "@rescript/core": "^1.6.1"
  }
}
```

**rescript.json template:**
```json
{
  "name": "@coreofkeen/my-package",
  "sources": {
    "dir": "src",
    "subdirs": true
  },
  "package-specs": {
    "module": "esmodule",
    "in-source": true,
    "suffix": ".res.js"
  },
  "bs-dependencies": [
    "@rescript/core"
  ],
  "bsc-flags": ["-open RescriptCore"],
  "warnings": {
    "number": "+A-42-48-9"
  }
}
```

**Create Index.res:**
```rescript
// src/Index.res
let version = "0.1.0"

let hello = (name) => {
  `Hello, ${name}!`
}
```

**Build and verify:**
```bash
pnpm install
pnpm res:build

# Should create src/Index.res.js
```

### Adding Package Dependencies

#### Internal Package Dependency

To use another workspace package:

```json
// packages/my-package/package.json
{
  "dependencies": {
    "@coreofkeen/core": "workspace:*"
  }
}
```

```json
// packages/my-package/rescript.json
{
  "bs-dependencies": [
    "@rescript/core",
    "@coreofkeen/core"
  ]
}
```

```rescript
// packages/my-package/src/Example.res
let result = Core.Array.sum([1, 2, 3])
```

#### External Package Dependency

```bash
cd packages/my-package
pnpm add some-package

# For ReScript bindings
pnpm add rescript-some-package
```

Update `rescript.json`:
```json
{
  "bs-dependencies": [
    "rescript-some-package"
  ]
}
```

## Working with Apps

### Creating a New App

```bash
# 1. Create app directory
mkdir -p apps/my-app/src

# 2. Create package.json and rescript.json (similar to package)

# 3. Create entry point
```

**For a server app:**
```rescript
// apps/my-app/src/server.res
@val external __dirname: string = "__dirname"

Console.log("Starting server...")

let server = Express.make()

server->Express.listen(3000, () => {
  Console.log("Server running on http://localhost:3000")
})
```

**For a client app:**
```rescript
// apps/my-app/src/App.res
@react.component
let make = () => {
  <div>
    <h1>{React.string("Hello World")}</h1>
  </div>
}

// Entry point
let root = ReactDOM.querySelector("#root")
switch root {
| Some(root) => ReactDOM.render(<App />, root)
| None => Console.error("Root element not found")
}
```

### Running Apps Locally

```bash
# API server (Phase 1+)
cd apps/api
pnpm start
# Runs on http://localhost:4000

# Web server (Phase 2+)
cd apps/web
pnpm start
# Runs on http://localhost:3000
```

## GraphQL Development

### Schema-First Workflow

```bash
# 1. Edit GraphQL schema
vim apps/api/schema.graphql

# 2. Generate types
pnpm graphql:codegen

# 3. Implement resolvers
vim apps/api/src/resolvers/Query.res

# 4. Write client queries
vim apps/web/src/queries/PostsQuery.res

# 5. Compile queries
pnpm relay:compiler

# 6. Build ReScript
pnpm res:build
```

### Example: Adding a New Query

**Step 1: Update schema**
```graphql
# apps/api/schema.graphql
type Query {
  posts: [Post!]!
  post(id: ID!): Post    # ← Add this
}
```

**Step 2: Implement resolver**
```rescript
// apps/api/src/resolvers/Query.res
let post = (parent, args, context) => {
  Database.getPostById(context.db, args.id)
}
```

**Step 3: Use in client**
```rescript
// apps/web/src/queries/PostQuery.res
module PostQuery = %relay(`
  query PostQuery($id: ID!) {
    post(id: $id) {
      id
      title
      content
    }
  }
`)

@react.component
let make = (~postId) => {
  let {post} = PostQuery.use(~variables={id: postId}, ())

  <div>
    <h1>{React.string(post.title)}</h1>
    <p>{React.string(post.content)}</p>
  </div>
}
```

### GraphQL Commands

| Command | Description |
|---------|-------------|
| `pnpm graphql:codegen` | Generate types from schema |
| `pnpm relay:compiler` | Compile Relay queries |
| `pnpm graphql:watch` | Watch schema for changes |

## Testing

### Unit Testing (Future)

```bash
# Run all tests
pnpm -r test

# Run tests in specific package
cd packages/core
pnpm test

# Watch mode
pnpm test -- --watch
```

### Test File Structure

```rescript
// packages/core/src/__tests__/Array_test.res
open Test

describe("Array.sum", () => {
  test("sums array of numbers", () => {
    let result = Array.sum([1, 2, 3])
    expect(result)->toBe(6)
  })

  test("returns 0 for empty array", () => {
    let result = Array.sum([])
    expect(result)->toBe(0)
  })
})
```

## Code Style & Conventions

### ReScript Style Guide

#### Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| **Modules** | PascalCase | `UserAuth`, `PostCard` |
| **Functions** | camelCase | `getUserById`, `createPost` |
| **Types** | camelCase | `user`, `postInput` |
| **Variants** | PascalCase with backtick | `` `Admin``, `` `User`` |
| **Constants** | camelCase | `maxRetries`, `apiUrl` |

#### Code Style

**Good:**
```rescript
// Explicit type annotations for public APIs
let add: (int, int) => int = (a, b) => a + b

// Use pipe operator for readability
let result =
  users
  ->Array.filter(u => u.age >= 18)
  ->Array.map(u => u.name)
  ->Array.sort(String.compare)

// Pattern matching over if/else when appropriate
let message = switch user.role {
| #Admin => "Welcome, admin"
| #User => "Welcome, user"
}
```

**Avoid:**
```rescript
// Missing type annotations
let add = (a, b) => a + b

// Nested function calls (hard to read)
let result = Array.sort(
  String.compare,
  Array.map(u => u.name, Array.filter(u => u.age >= 18, users))
)

// Complex if/else chains
let message = if user.role == #Admin {
  "Welcome, admin"
} else if user.role == #User {
  "Welcome, user"
} else {
  "Welcome"
}
```

### File Organization

```rescript
// 1. Module documentation
/**
 * User authentication module
 *
 * Provides functions for user login, logout, and session management
 */

// 2. Type definitions
type user = {
  id: string,
  name: string,
  email: string,
}

type error = [
  | #NotFound
  | #Unauthorized
  | #InvalidInput(string)
]

// 3. Helper functions (private)
let validateEmail = (email) => {
  // ...
}

// 4. Public API
let login: (string, string) => promise<result<user, error>>
let login = async (email, password) => {
  // ...
}

let logout: (string) => promise<unit>
let logout = async (userId) => {
  // ...
}
```

### GraphQL Conventions

#### Schema Naming

- **Types:** PascalCase (e.g., `User`, `Post`)
- **Fields:** camelCase (e.g., `createdAt`, `userId`)
- **Enums:** SCREAMING_SNAKE_CASE (e.g., `ADMIN`, `USER`)
- **Input types:** Suffix with `Input` (e.g., `CreatePostInput`)

#### Query/Mutation Naming

```graphql
# Queries: noun-based
posts
post(id: ID!)
user(id: ID!)

# Mutations: verb-based
createPost(input: CreatePostInput!)
updatePost(id: ID!, input: UpdatePostInput!)
deletePost(id: ID!)
```

### Git Conventions

#### Branch Naming

```
feature/<feature-name>    # New feature
fix/<bug-description>     # Bug fix
docs/<doc-update>         # Documentation
refactor/<description>    # Code refactoring
chore/<task>              # Maintenance tasks
```

#### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(api): add user authentication endpoint
fix(web): resolve SSR hydration issue
docs: update architecture documentation
refactor(core): simplify array utilities
chore(deps): upgrade rescript to v12.0.0
```

## Troubleshooting

### Common Issues

#### Issue: "Module not found" error

**Symptom:**
```
Error: Module "MyModule" not found
```

**Solution:**
```bash
# 1. Ensure module file exists
ls packages/core/src/MyModule.res

# 2. Rebuild the package
cd packages/core
pnpm res:clean
pnpm res:build

# 3. Check rescript.json includes the source directory
```

#### Issue: Build is slow

**Symptom:**
```
Build takes > 5 seconds
```

**Solution:**
```bash
# 1. Use watch mode instead of repeated builds
pnpm dev

# 2. Build only changed packages
pnpm --filter @coreofkeen/core res:build

# 3. Clean and rebuild if needed
pnpm clean && pnpm build
```

#### Issue: Type errors after schema change

**Symptom:**
```
Type mismatch after updating GraphQL schema
```

**Solution:**
```bash
# 1. Regenerate types from schema
pnpm graphql:codegen

# 2. Recompile Relay queries
pnpm relay:compiler

# 3. Rebuild ReScript
pnpm res:build
```

#### Issue: Package not linking correctly

**Symptom:**
```
Cannot find package @coreofkeen/core
```

**Solution:**
```bash
# 1. Reinstall dependencies
rm -rf node_modules
pnpm install

# 2. Verify workspace configuration
cat pnpm-workspace.yaml

# 3. Check package.json dependency version
# Should be "workspace:*"
```

### Debug Tips

#### Enable Verbose Logging

```bash
# ReScript compiler verbose mode
pnpm res:build -- -verbose

# pnpm verbose mode
pnpm install --loglevel debug
```

#### Check Generated JavaScript

```bash
# ReScript generates .res.js files
cat packages/core/src/Index.res.js

# Verify it's valid ESM JavaScript
node packages/core/src/Index.res.js
```

#### Validate GraphQL Schema

```bash
# (Phase 1+)
# Validate schema syntax
npx graphql-inspector validate schema.graphql

# Check for breaking changes
npx graphql-inspector diff old-schema.graphql new-schema.graphql
```

## Common Tasks

### Add a New Dependency to a Package

```bash
cd packages/my-package
pnpm add some-package

# For dev dependencies
pnpm add -D some-dev-package
```

### Update All Dependencies

```bash
# Update all packages to latest compatible versions
pnpm update

# Update to specific version
pnpm add rescript@12.0.0 --filter @coreofkeen/core
```

### Create a Production Build

```bash
# Build all packages in production mode
NODE_ENV=production pnpm build

# (Phase 1+)
# Build and bundle apps
cd apps/api
pnpm build

cd apps/web
pnpm build
```

### Check for Type Errors

```bash
# ReScript automatically type-checks during build
pnpm res:build

# No separate type-check command needed
# If build succeeds, types are correct!
```

### Format Code

```bash
# ReScript has built-in formatter
pnpm -r format

# Or format specific files
rescript format src/MyModule.res
```

### View Package Dependency Graph

```bash
# List all packages and their dependencies
pnpm list --depth=0

# Show dependency tree
pnpm list --depth=2

# Filter specific package
pnpm list --filter @coreofkeen/core
```

## Related Documentation

- [Architecture Guide](./ARCHITECTURE.md) - System architecture
- [GraphQL Schema Guide](./GRAPHQL_SCHEMA.md) - GraphQL conventions
- [Package Reference](./PACKAGES.md) - Detailed package docs
- [Roadmap](./ROADMAP.md) - Project timeline

---

**Need Help?**
- Check [Troubleshooting](#troubleshooting) section above
- Review [ReScript documentation](https://rescript-lang.org/docs)
- Open an issue on GitHub
