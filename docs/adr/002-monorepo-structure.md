# ADR-002: Monorepo Structure

**Status:** ✅ Accepted
**Date:** 2025-11-17
**Deciders:** Architecture Team

## Context

We need to organize the Core of Keen codebase to support:
- Multiple applications (API, web, mobile)
- Shared code between applications
- Independent versioning and deployment
- Type-safe code sharing

### Requirements

1. **Code Sharing:** Reuse auth, UI components, GraphQL schema across apps
2. **Type Safety:** Ensure shared code maintains type safety
3. **Independent Development:** Work on apps independently
4. **Fast Builds:** Incremental compilation, fast feedback loops
5. **Clear Boundaries:** Each app/package has clear responsibilities

### Organizational Patterns

**Monorepo:** All code in one repository
- Pros: Easy code sharing, atomic changes, consistent tooling
- Cons: Can become large, need good tooling

**Polyrepo:** Each app/package in separate repository
- Pros: Clear boundaries, independent versioning
- Cons: Hard to share code, versioning nightmare, duplicate work

**Hybrid:** Some repos with multiple packages
- Pros: Balance between mono and poly
- Cons: Complexity in deciding what goes where

## Decision

**We will use a monorepo structure organized with pnpm workspaces.**

### Structure

```
monorepo/
├── packages/          # Shared packages
│   ├── core/         # Utilities
│   ├── graphql-schema/  # GraphQL types
│   ├── auth/         # Auth logic
│   ├── ui/           # React components
│   └── graphql-client/  # Relay config
├── apps/             # Applications
│   ├── api/          # GraphQL server
│   ├── web/          # Web SSR
│   └── mobile/       # React Native
├── docs/             # Documentation
├── pnpm-workspace.yaml
└── package.json
```

### Why Monorepo?

1. **Atomic Changes Across Apps**
   - Change schema → update all clients in one PR
   - Refactor shared code → see impact everywhere
   - No "update dependency version" PRs

2. **Shared Code is Easy**
   ```rescript
   // packages/ui/src/Button.res
   @react.component
   let make = (~children) => <button>{children}</button>

   // apps/web/src/Home.res
   open UI
   <Button>{React.string("Click me")}</Button>

   // apps/mobile/src/HomeScreen.res
   open UI
   <Button>{React.string("Click me")}</Button>
   ```

3. **Type Safety Maintained**
   - ReScript compiler checks across packages
   - GraphQL codegen sees all queries
   - Relay compiler processes all fragments

4. **Consistent Tooling**
   - Same ReScript version everywhere
   - Same build commands
   - Same linting rules
   - Same CI/CD pipeline

5. **Fast Incremental Builds**
   - pnpm links packages efficiently
   - ReScript does incremental compilation
   - Only rebuild what changed

### Why pnpm?

1. **Efficient Disk Usage**
   - Content-addressed storage
   - Hard links to global store
   - No duplicate packages

2. **Strict Dependency Resolution**
   - No phantom dependencies
   - Explicit about what you use

3. **Fast**
   - Faster than npm/yarn
   - Parallel installation

4. **Workspace Support**
   - First-class monorepo support
   - Simple configuration

## Alternatives Considered

### Alternative 1: Polyrepo (Multiple Repositories)

**Structure:**
```
coreofkeen-api/
coreofkeen-web/
coreofkeen-mobile/
coreofkeen-shared-ui/
coreofkeen-shared-auth/
```

**Pros:**
- Clear separation
- Independent CI/CD
- Can use different tech stacks

**Cons:**
- ❌ Hard to share code (need to publish packages)
- ❌ Breaking changes require coordinated updates
- ❌ Duplicate dependencies across repos
- ❌ Version drift between packages
- ❌ Multiple places to update documentation

**Verdict:** ❌ Too much overhead for our use case

### Alternative 2: Lerna/Turborepo Monorepo

**Pros:**
- Task orchestration
- Caching across builds
- Distributed execution

**Cons:**
- ❌ More complex setup
- ❌ Adds another tool to learn
- ❌ pnpm workspaces sufficient for our size

**Verdict:** ❌ Overkill for current scale, revisit if needed

### Alternative 3: Yarn Workspaces

**Pros:**
- Workspace support
- Widely used

**Cons:**
- ❌ Slower than pnpm
- ❌ Looser dependency resolution
- ❌ More disk space used

**Verdict:** ❌ pnpm is faster and more efficient

## Consequences

### Positive

1. **Simplified Code Sharing**
   ```json
   // packages/web/package.json
   {
     "dependencies": {
       "@coreofkeen/ui": "workspace:*",
       "@coreofkeen/auth": "workspace:*"
     }
   }
   ```

2. **Single Command to Build Everything**
   ```bash
   pnpm build  # Builds all packages + apps
   ```

3. **Atomic Refactoring**
   - Rename a function in `packages/core`
   - ReScript compiler shows all usages
   - Update everything in one commit

4. **Consistent Versioning**
   - All packages use same ReScript version
   - All packages use same React version
   - No version conflicts

5. **Single Source of Truth**
   - One docs/ directory
   - One CI/CD pipeline
   - One set of conventions

6. **Easy Onboarding**
   - Clone one repo
   - Run `pnpm install`
   - Everything works

### Negative

1. **Larger Repository**
   - More files to clone
   - Larger git history

   **Mitigation:**
   - Use git shallow clone for CI
   - .gitignore build artifacts

2. **All or Nothing Builds**
   - CI must build/test everything

   **Mitigation:**
   - Use `pnpm --filter` for selective builds
   - Use Turborepo if builds become slow

3. **Shared CI/CD**
   - Changes in one app trigger CI for all apps

   **Mitigation:**
   - Use path-based CI triggers
   - Skip unchanged apps

4. **Package Boundaries Can Blur**
   - Tempting to directly import from other packages

   **Mitigation:**
   - Clear package.json dependencies
   - ReScript's module system enforces boundaries

5. **Initial Complexity**
   - Need to understand workspace structure

   **Mitigation:**
   - Document clearly (DEVELOPMENT.md)
   - Follow conventions

### Risks

1. **Repository Becomes Unwieldy**
   - Too many packages/apps
   - Slow git operations

   **Mitigation:**
   - Keep packages focused
   - Extract services when they outgrow monorepo
   - Monitor repo size

2. **Dependency Conflicts**
   - Packages need different versions

   **Mitigation:**
   - Standardize on versions when possible
   - Use peerDependencies for flexibility
   - Document exceptions

3. **Build Time Increases**
   - More packages = longer builds

   **Mitigation:**
   - ReScript is fast (< 100ms incremental)
   - Use `pnpm -r --parallel` for parallel builds
   - Add Turborepo if needed

## Implementation Guidelines

### Package Naming

```
@coreofkeen/core
@coreofkeen/auth
@coreofkeen/ui
```

All packages under `@coreofkeen` scope

### Workspace Configuration

```yaml
# pnpm-workspace.yaml
packages:
  - 'packages/*'
  - 'apps/*'
```

### Package Dependencies

**Internal:**
```json
{
  "dependencies": {
    "@coreofkeen/core": "workspace:*"
  }
}
```

**External:**
```json
{
  "dependencies": {
    "react": "^18.2.0"
  }
}
```

### Build Order

pnpm automatically resolves build order based on dependencies:

```
1. packages/core (no deps)
2. packages/graphql-schema (depends on core)
3. packages/auth (depends on core, graphql-schema)
4. packages/ui (depends on core, graphql-schema)
5. packages/graphql-client (depends on core, auth)
6. apps/api (depends on packages)
7. apps/web (depends on packages)
8. apps/mobile (depends on packages)
```

### Progressive Extraction

**Start:** All code in monorepo

**When to extract:**
- Service becomes large (> 50k LOC)
- Service needs independent scaling
- Service has different tech requirements
- Team grows and wants ownership

**How to extract:**
1. Keep shared packages in monorepo
2. Move app to separate repo
3. Publish shared packages to npm
4. Update app to use published packages

## Success Criteria

- ✅ Single `pnpm install` sets up entire project
- ✅ Changes in shared packages immediately available to apps
- ✅ Build completes in < 30 seconds (cold), < 5 seconds (incremental)
- ✅ No circular dependencies between packages
- ✅ Clear package boundaries

## Related Decisions

- [ADR-001: GraphQL over REST](./001-graphql-over-rest.md) - Enables shared GraphQL schema package
- [ADR-003: ReScript Relay](./003-rescript-relay.md) - Works across monorepo apps

## References

- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Monorepo Best Practices](https://monorepo.tools/)
- [Why Monorepos](https://www.robinwieruch.de/javascript-monorepos/)

---

[← Back to ADR Index](./README.md)
