# ADR-003: ReScript Relay for GraphQL Client

**Status:** ✅ Accepted
**Date:** 2025-11-17
**Deciders:** Architecture Team

## Context

With GraphQL chosen as our API layer ([ADR-001](./001-graphql-over-rest.md)), we need to select a GraphQL client for our ReScript web and mobile applications.

### Requirements

1. **Type Safety:** Must generate types from GraphQL schema
2. **ReScript Integration:** First-class ReScript support
3. **Multi-Platform:** Work on web and React Native
4. **Performance:** Efficient caching and data fetching
5. **Developer Experience:** Good tooling and documentation
6. **Production Ready:** Stable and battle-tested

### GraphQL Client Landscape

**Relay (Meta):**
- Compiler-driven approach
- Normalized cache
- Fragment co-location
- Used in production at Meta

**Apollo Client:**
- Most popular GraphQL client
- Good caching
- Rich ecosystem
- TypeScript-focused

**URQL:**
- Lightweight
- Extensible
- Good for smaller apps
- TypeScript-focused

## Decision

**We will use rescript-relay as our GraphQL client for web and mobile applications.**

**Note:** The admin panel uses React Admin with a custom GraphQL data provider instead of rescript-relay. See [ADR-006: React Admin without ReScript](./006-react-admin-without-rescript.md).

### Why rescript-relay?

1. **Best-in-Class Type Safety**
   ```rescript
   // Define query
   module PostsQuery = %relay(`
     query PostsListQuery {
       posts {
         id
         title
         author {
           name
         }
       }
     }
   `)

   // Use query (fully typed!)
   @react.component
   let make = () => {
     let {posts} = PostsQuery.use(~variables=(), ())
     // posts: array<PostsListQuery_graphql.Types.response_posts>
     // Full autocomplete and type checking!
   }
   ```

2. **Production-Tested at Meta**
   - Powers Facebook and Instagram
   - Billions of queries per day
   - Battle-tested in React Native
   - Continuously improved

3. **Normalized Cache**
   - Automatic cache normalization by ID
   - No cache invalidation logic needed
   - Optimistic updates built-in
   - Excellent performance

4. **Fragment Co-location**
   ```rescript
   // Component defines its data needs
   module Fragment = %relay(`
     fragment PostCard_post on Post {
       id
       title
       excerpt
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

5. **React Native Support**
   - Same API on web and mobile
   - Meta uses it for React Native apps
   - Proven at scale

6. **Compiler Integration**
   - `relay-compiler` extracts queries at build time
   - Optimizes queries
   - Validates against schema
   - Generates optimized code

7. **Excellent ReScript Bindings**
   - Maintained by @zth (active contributor)
   - Used in production
   - Great documentation
   - Type-safe from end to end

## Alternatives Considered

### Alternative 1: rescript-apollo-client

**Pros:**
- Apollo is popular
- Rich ecosystem
- Good documentation

**Cons:**
- ❌ Less type-safe than Relay
- ❌ Manual cache configuration
- ❌ No compiler integration
- ❌ ReScript bindings less mature
- ❌ More runtime overhead

**Verdict:** ❌ Less type safety, more manual work

### Alternative 2: URQL with ReScript bindings

**Pros:**
- Lightweight
- Flexible
- Good caching

**Cons:**
- ❌ ReScript bindings not mature
- ❌ Less opinionated (more decisions needed)
- ❌ Smaller community
- ❌ Not optimized for React Native

**Verdict:** ❌ Bindings not production-ready

### Alternative 3: graphql-request (Raw GraphQL)

**Pros:**
- Simple
- Minimal abstraction
- Full control

**Cons:**
- ❌ No caching
- ❌ No normalization
- ❌ Manual type generation
- ❌ No optimistic updates
- ❌ More boilerplate

**Verdict:** ❌ Too low-level, reinventing the wheel

### Alternative 4: Custom GraphQL Client

**Pros:**
- Full control
- Tailored to our needs

**Cons:**
- ❌ Huge time investment
- ❌ Hard to get caching right
- ❌ Maintenance burden
- ❌ No battle-testing

**Verdict:** ❌ Not worth the effort

## Consequences

### Positive

1. **Type Safety from Schema to UI**
   ```
   GraphQL Schema → relay-compiler → ReScript Types → React Components
   ```
   - Change schema → compiler shows all affected code
   - Rename field → updates everywhere
   - Zero runtime type errors

2. **Fragment Co-location**
   ```rescript
   // Each component declares its data needs
   module PostCard = {
     module Fragment = %relay(`
       fragment PostCard_post on Post {
         id
         title
       }
     `)

     @react.component
     let make = (~post) => {
       let post = Fragment.use(post)
       <div>{React.string(post.title)}</div>
     }
   }

   // Parent query spreads fragment
   module PostsQuery = %relay(`
     query PostsListQuery {
       posts {
         id
         ...PostCard_post
       }
     }
   `)
   ```

3. **Automatic Cache Management**
   ```rescript
   // Mutation automatically updates cache
   CreatePostMutation.commitMutation(
     ~variables={title: "New Post", content: "..."},
     ~onCompleted=_ => {
       // Cache already updated!
       // All queries referencing posts are refreshed
     },
     ()
   )
   ```

4. **Optimistic Updates**
   ```rescript
   DeletePostMutation.commitMutation(
     ~variables={id: postId},
     ~optimisticResponse={
       deletePost: true
     },
     ~updater=(store, response) => {
       // Update cache optimistically
       // UI updates immediately
     },
     ()
   )
   ```

5. **Same Code for Web and Mobile**
   ```rescript
   // packages/ui/src/PostCard.res
   // Works identically on:
   // - Web (apps/web)
   // - Mobile (apps/mobile)
   ```

6. **Built-in Pagination**
   ```rescript
   module PostsQuery = %relay(`
     query PostsListQuery($first: Int, $after: String) {
       posts(first: $first, after: $after) @connection(key: "PostsList_posts") {
         edges {
           node {
             id
             title
           }
         }
       }
     }
   `)

   // Relay handles pagination automatically
   let {data, loadNext} = PostsQuery.usePaginationFragment(...)
   ```

7. **Developer Experience**
   - Autocomplete everywhere
   - Instant feedback on schema changes
   - GraphiQL integration
   - Excellent error messages

### Negative

1. **Learning Curve**
   - Relay has its own patterns (fragments, connections, etc.)
   - More opinionated than Apollo
   - Requires understanding Relay concepts

   **Mitigation:**
   - Team has GraphQL experience
   - Good documentation available
   - Start simple, learn advanced features as needed

2. **Build Complexity**
   - Need to run `relay-compiler` before ReScript build
   - Extra step in build pipeline

   **Mitigation:**
   - Automate in package.json scripts
   - Document clearly
   - Use watch mode in development

3. **Relay Compiler Requirement**
   - Must keep `schema.graphql` in sync
   - Compiler can be strict about query structure

   **Mitigation:**
   - Make schema generation part of build
   - CI verifies schema is up to date

4. **More Opinionated**
   - Relay enforces patterns (fragments, connections, etc.)
   - Less flexible than Apollo

   **Mitigation:**
   - Patterns are good! Less decisions = more consistency
   - Patterns are proven at scale

5. **Size**
   - Relay is larger than simpler clients
   - ~40-50kb gzipped

   **Mitigation:**
   - Performance benefits outweigh size
   - Size is acceptable for our use case
   - Tree-shaking reduces actual bundle size

### Risks

1. **ReScript Bindings Maintenance**
   - Bindings need to keep up with Relay updates

   **Mitigation:**
   - Bindings are actively maintained
   - Large community using them
   - Can contribute fixes if needed

2. **Fragment Complexity**
   - Too many fragments can be confusing
   - Over-fragmentation possible

   **Mitigation:**
   - Follow best practices
   - Use fragments for reusable components
   - Document fragment patterns

3. **Cache Complexity**
   - Normalized cache can be tricky to debug

   **Mitigation:**
   - Use Relay DevTools
   - Add logging in development
   - Start with simple cache updates

## Implementation Plan

### Phase 1: Setup
1. Install `rescript-relay`
2. Install `relay-compiler`
3. Configure `relay.config.js`
4. Setup build pipeline

### Phase 2: Basic Usage
1. Create Relay environment
2. Write first query
3. Implement query in React component
4. Test end-to-end

### Phase 3: Advanced Features
1. Mutations with cache updates
2. Optimistic updates
3. Pagination
4. Subscriptions (future)

### Phase 4: Mobile Integration
1. Setup Relay in React Native
2. Reuse fragments from web
3. Test on both platforms

## Build Pipeline

```bash
# 1. Generate GraphQL schema
pnpm graphql:codegen

# 2. Compile Relay queries
pnpm relay:compiler

# 3. Build ReScript
pnpm res:build

# 4. Bundle (if needed)
pnpm bundle
```

**Automated in package.json:**
```json
{
  "scripts": {
    "build": "pnpm graphql:codegen && pnpm relay:compiler && pnpm res:build",
    "dev": "concurrently \"pnpm graphql:watch\" \"pnpm relay:watch\" \"pnpm res:dev\""
  }
}
```

## Success Criteria

- ✅ All GraphQL queries are type-safe
- ✅ Fragments work across web and mobile
- ✅ Cache updates automatically
- ✅ Build time < 30 seconds (cold), < 5 seconds (incremental)
- ✅ Zero runtime GraphQL type errors

## Related Decisions

- [ADR-001: GraphQL over REST](./001-graphql-over-rest.md) - Chose GraphQL as API
- [ADR-002: Monorepo Structure](./002-monorepo-structure.md) - Enables shared fragments
- [ADR-005: Code-First Schema with Pothos](./005-code-first-pothos-schema.md) - Schema that Relay consumes
- [ADR-006: React Admin](./006-react-admin-without-rescript.md) - Admin uses React Admin, not Relay

## References

- [Relay Documentation](https://relay.dev/)
- [rescript-relay Documentation](https://rescript-relay-documentation.vercel.app/)
- [Relay Tutorial](https://relay.dev/docs/tutorial/intro/)
- [Thinking in Relay](https://relay.dev/docs/principles-and-architecture/thinking-in-relay/)

---

[← Back to ADR Index](./README.md)
