# ADR-001: GraphQL over REST

**Status:** ✅ Accepted
**Date:** 2025-11-17
**Deciders:** Architecture Team

## Context

We need to choose an API architecture for Core of Keen that will serve multiple clients:
- Web application (SSR + client-side)
- Admin panel
- React Native mobile app (planned for 3 months)

### Requirements

1. **Multi-platform support:** Same API must work for web and mobile
2. **Type safety:** End-to-end type safety from API to clients
3. **Flexible querying:** Clients should fetch only the data they need
4. **Real-time capable:** Should support future real-time features
5. **Developer experience:** Good tooling and ReScript support

### Current Industry Landscape

**REST:**
- Mature, well-understood
- Good caching with HTTP
- Verbose for complex data
- Over/under-fetching common
- Versioning challenges

**GraphQL:**
- Single endpoint
- Client-specified queries
- Strong type system
- Built-in introspection
- Growing ecosystem

**gRPC:**
- High performance
- Strong typing
- Complex setup
- Limited browser support

## Decision

**We will use GraphQL (specifically GraphQL Yoga) as our API layer.**

### Why GraphQL?

1. **Multi-Platform Ready**
   - Same API for web and mobile
   - No need for different endpoints or versions
   - Relay works identically on web and React Native

2. **Type Safety**
   - Schema is source of truth
   - Automatic code generation
   - ReScript integration via rescript-relay
   - Compile-time guarantees

3. **Flexible Querying**
   - Clients request exactly what they need
   - No over-fetching (important for mobile)
   - No under-fetching (no need for multiple roundtrips)

4. **Excellent ReScript Support**
   - `rescript-relay` is mature and production-tested
   - Used by Meta for React Native
   - Strong type inference

5. **Future-Proof**
   - Built-in support for subscriptions (real-time)
   - Easy to add new fields without breaking clients
   - Good deprecation story

## Alternatives Considered

### Alternative 1: REST API

**Pros:**
- Simpler initial setup
- Familiar to most developers
- Good HTTP caching
- Mature ecosystem

**Cons:**
- Multiple endpoints for different data needs
- Over-fetching/under-fetching common
- Versioning challenges (`/api/v1`, `/api/v2`)
- Mobile apps need different endpoints than web
- Manual type generation

**Verdict:** ❌ Too many endpoints needed for mobile/web differences

### Alternative 2: tRPC

**Pros:**
- End-to-end type safety (TypeScript)
- Simple setup
- Great DX

**Cons:**
- TypeScript-focused (not ideal for ReScript)
- Less mature than GraphQL
- Weaker mobile story
- Not designed for multiple platforms

**Verdict:** ❌ TypeScript-centric, not suitable for ReScript monorepo

### Alternative 3: gRPC

**Pros:**
- High performance
- Strong typing
- Binary protocol

**Cons:**
- Complex setup
- Limited browser support (needs grpc-web)
- Worse DX than GraphQL
- No ReScript bindings

**Verdict:** ❌ Overkill for this use case, poor browser support

## Consequences

### Positive

1. **Single API for All Platforms**
   - Web, admin, and mobile use the same GraphQL endpoint
   - Consistent data fetching patterns
   - Share queries and fragments

2. **Type Safety Everywhere**
   ```rescript
   // GraphQL Schema (SDL)
   type Post {
     id: ID!
     title: String!
   }

   // Auto-generated ReScript types
   type post = {
     id: string,
     title: string,
   }

   // Type-safe queries
   module Query = %relay(`
     query PostsQuery {
       posts { id, title }
     }
   `)
   ```

3. **Optimized Data Fetching**
   - Mobile can request minimal data
   - Web can request more detailed data
   - No separate "mobile API"

4. **Easy Evolution**
   - Add fields without breaking clients
   - Deprecate fields gracefully
   - No versioning nightmare

5. **Built-in Documentation**
   - GraphQL schema is self-documenting
   - GraphiQL/GraphQL Playground for exploration
   - Introspection for tooling

6. **Relay Benefits**
   - Normalized cache (automatic)
   - Optimistic updates
   - Pagination support
   - Fragment co-location

### Negative

1. **Learning Curve**
   - Team needs to learn GraphQL
   - Schema design requires thought
   - Relay has its own patterns

   **Mitigation:** Team has GraphQL experience (stated in requirements)

2. **Complexity**
   - More complex than REST initially
   - N+1 query problems possible
   - Caching more complex than HTTP caching

   **Mitigation:**
   - Use DataLoader for N+1 problems
   - Relay handles client caching
   - Start simple, optimize later

3. **Tooling Setup**
   - Need GraphQL codegen
   - Need Relay compiler
   - More build steps

   **Mitigation:** Document setup clearly, automate in package.json scripts

4. **File Uploads**
   - Not part of GraphQL spec
   - Need `Upload` scalar
   - Requires special handling

   **Mitigation:** Use GraphQL multipart request spec (well-supported)

### Risks

1. **Performance at Scale**
   - Complex queries can be expensive
   - Need query cost analysis

   **Mitigation:**
   - Add query complexity limits
   - Monitor query performance
   - Optimize hot paths
   - Use database indexes

2. **SQLite + GraphQL**
   - SQLite doesn't have advanced query planning
   - Might need to move to PostgreSQL

   **Mitigation:**
   - Design for PostgreSQL migration from day 1
   - Use abstraction layer for database queries
   - Plan migration when performance becomes an issue

3. **Mobile Data Usage**
   - GraphQL requests can be large (JSON)

   **Mitigation:**
   - Use query persisting (Relay supports this)
   - Enable gzip compression
   - Design efficient queries

## Implementation Plan

### Phase 1: Foundation
1. Setup GraphQL Yoga server
2. Define initial schema (users, posts)
3. Implement resolvers
4. Add authentication to context

### Phase 2: Client Integration
1. Setup rescript-relay in web app
2. Configure Relay environment
3. Write queries and mutations
4. Implement fragment co-location

### Phase 3: Mobile
1. Setup Relay in React Native
2. Reuse queries and fragments from web
3. Optimize for mobile data usage

## Monitoring & Success Criteria

### Metrics to Track

- GraphQL query latency (p50, p95, p99)
- Query complexity scores
- Cache hit rates (Relay)
- Mobile data usage
- Error rates

### Success Criteria

- ✅ Query latency < 100ms (p95)
- ✅ Zero breaking changes to clients
- ✅ Same codebase for web and mobile queries
- ✅ Type safety maintained across stack

## Implementation Note

**GraphQL schema is built using Pothos** (TypeScript, code-first). See [ADR-005: Code-First Schema with Pothos](./005-code-first-pothos-schema.md) for details on schema building approach.

**Admin panel uses React Admin** instead of rescript-relay. See [ADR-006: React Admin without ReScript](./006-react-admin-without-rescript.md) for admin client approach.

## Related Decisions

- [ADR-002: Monorepo Structure](./002-monorepo-structure.md) - Supports shared GraphQL schema package
- [ADR-003: ReScript Relay](./003-rescript-relay.md) - Client library choice (web/mobile)
- [ADR-004: SQLite Database](./004-sqlite-database.md) - Database for GraphQL resolvers
- [ADR-005: Code-First Schema with Pothos](./005-code-first-pothos-schema.md) - Schema building approach
- [ADR-006: React Admin](./006-react-admin-without-rescript.md) - Admin client approach

## References

- [GraphQL Best Practices](https://graphql.org/learn/best-practices/)
- [Relay Documentation](https://relay.dev/)
- [rescript-relay](https://rescript-relay-documentation.vercel.app/)
- [GraphQL Yoga](https://the-guild.dev/graphql/yoga-server)
- [Production Ready GraphQL](https://book.productionreadygraphql.com/)

---

[← Back to ADR Index](./README.md)
