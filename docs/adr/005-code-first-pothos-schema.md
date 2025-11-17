# ADR-005: Code-First Schema with Pothos

**Status:** ✅ Accepted
**Date:** 2025-11-17
**Deciders:** Architecture Team

## Context

With GraphQL chosen as our API layer ([ADR-001](./001-graphql-over-rest.md)), we need to decide how to build and maintain the GraphQL schema. We also need to ensure the schema is **Relay-compliant** for use with rescript-relay ([ADR-003](./003-rescript-relay.md)).

### Requirements

1. **Relay Compliance:** Must support Relay patterns (Node interface, connections, etc.)
2. **Type Safety:** Schema building must be type-safe
3. **Maintainability:** Easy to maintain and evolve the schema
4. **Developer Experience:** Good tooling and IDE support
5. **No Subscriptions Initially:** Start simple, add subscriptions later if needed
6. **SDL Export:** Must export SDL for rescript-relay consumption

### Schema Approaches

**Schema-First (SDL):**
- Write schema in GraphQL SDL (`.graphql` files)
- Generate types and resolvers from schema
- Schema is source of truth

**Code-First:**
- Define schema in programming language (TypeScript/JavaScript)
- Generate GraphQL schema from code
- Code is source of truth

## Decision

**We will use Pothos (TypeScript) for code-first GraphQL schema building.**

### Why Pothos?

1. **Best-in-Class Relay Support**
   ```typescript
   // Automatic Relay compliance with plugins
   import SchemaBuilder from '@pothos/core';
   import RelayPlugin from '@pothos/plugin-relay';

   const builder = new SchemaBuilder({
     plugins: [RelayPlugin],
     relayOptions: {
       // Automatic Node interface
       // Automatic connection types
       // Cursor-based pagination
     },
   });

   // Define a Relay-compliant type
   builder.node('Post', {
     id: { resolve: (post) => post.id },
     loadOne: (id) => database.getPostById(id),
     fields: (t) => ({
       title: t.exposeString('title'),
       content: t.exposeString('content'),
     }),
   });
   ```

2. **Type-Safe Schema Building**
   ```typescript
   interface Post {
     id: string;
     title: string;
     content: string;
     authorId: string;
   }

   // Pothos knows the types!
   builder.objectType('Post', {
     fields: (t) => ({
       id: t.exposeID('id'),
       title: t.exposeString('title'),
       // TypeScript error if you try to expose a field that doesn't exist
       // invalidField: t.exposeString('doesNotExist'), // ❌ Error!
     }),
   });
   ```

3. **Resolvers Co-located with Types**
   ```typescript
   // Define type and resolvers together
   builder.objectType('Post', {
     fields: (t) => ({
       author: t.field({
         type: 'User',
         resolve: async (post) => {
           // Type-safe resolver
           return await database.getUserById(post.authorId);
         },
       }),
     }),
   });
   ```

4. **SDL Export for rescript-relay**
   ```typescript
   import { printSchema } from 'graphql';
   import { schema } from './schema';
   import fs from 'fs';

   // Export SDL for rescript-relay
   fs.writeFileSync('schema.graphql', printSchema(schema));
   ```

5. **Easy to Start Simple**
   ```typescript
   // No subscriptions needed initially
   const builder = new SchemaBuilder({
     plugins: [RelayPlugin],
     // Just Query and Mutation to start
   });

   // Add subscriptions later when needed
   builder.subscriptionType({
     fields: (t) => ({
       postCreated: t.field({ ... }),
     }),
   });
   ```

6. **Excellent TypeScript Integration**
   - Full autocomplete in VS Code
   - Type errors at build time
   - Refactoring support
   - Works seamlessly with TypeScript API server

## Alternatives Considered

### Alternative 1: Schema-First (SDL)

**Example:**
```graphql
# schema.graphql
type Post implements Node {
  id: ID!
  title: String!
  content: String!
  author: User!
}

type Query {
  post(id: ID!): Post
  posts: [Post!]!
}
```

**Pros:**
- Clear, readable schema definition
- Language-agnostic
- Easy to review in PRs
- Good for API design discussions

**Cons:**
- ❌ No automatic Relay compliance (manual Node interface, connections)
- ❌ Manual resolver type generation
- ❌ Schema and resolvers in separate files
- ❌ Less type safety (can define schema that doesn't match resolvers)
- ❌ More boilerplate for Relay patterns

**Verdict:** ❌ Too much manual work for Relay compliance

### Alternative 2: GraphQL Nexus (Code-First)

**Example:**
```typescript
import { objectType, queryType } from 'nexus';

const Post = objectType({
  name: 'Post',
  definition(t) {
    t.id('id');
    t.string('title');
    t.string('content');
  },
});
```

**Pros:**
- Code-first with TypeScript
- Good type safety
- Popular in TypeScript community

**Cons:**
- ❌ Relay support is less mature than Pothos
- ❌ Less active development
- ❌ More complex setup for Relay patterns
- ❌ Smaller ecosystem

**Verdict:** ❌ Pothos has better Relay support

### Alternative 3: TypeGraphQL (Code-First, Decorators)

**Example:**
```typescript
@ObjectType()
class Post {
  @Field(type => ID)
  id: string;

  @Field()
  title: string;

  @Field()
  content: string;
}
```

**Pros:**
- Clean decorator syntax
- Class-based approach
- Good for OOP-style code

**Cons:**
- ❌ Decorators are experimental in TypeScript
- ❌ Less flexible than Pothos
- ❌ Relay support requires additional work
- ❌ Classes less idiomatic in functional codebases

**Verdict:** ❌ Decorator syntax not ideal, less Relay support

### Alternative 4: Hasura/Postgraphile (Auto-Generated)

**Pros:**
- Automatic schema from database
- No schema code to write
- Built-in Relay support

**Cons:**
- ❌ Less control over schema design
- ❌ Requires PostgreSQL (we use SQLite)
- ❌ Adds infrastructure dependency
- ❌ Hard to customize resolvers

**Verdict:** ❌ Too much magic, not suitable for SQLite

## Consequences

### Positive

1. **Automatic Relay Compliance**
   - No manual Node interface implementation
   - Automatic connection types
   - Cursor-based pagination built-in

2. **Type-Safe Schema Evolution**
   ```typescript
   // Add a field - TypeScript ensures it exists on the type
   builder.objectType('Post', {
     fields: (t) => ({
       excerpt: t.string({
         resolve: (post) => post.content.substring(0, 100),
       }),
     }),
   });
   ```

3. **Co-located Resolvers**
   - Schema and resolver logic together
   - Easier to maintain
   - Better code organization

4. **SDL Export for Clients**
   - Pothos generates executable schema
   - Export to `schema.graphql`
   - rescript-relay uses SDL for type generation

5. **Easy to Extend**
   - Add plugins as needed (Dataloader, Prisma, etc.)
   - Gradually add complexity
   - Start without subscriptions, add later

6. **Great Developer Experience**
   - Full TypeScript autocomplete
   - Immediate feedback on errors
   - Good documentation

### Negative

1. **Learning Curve**
   - Need to learn Pothos API
   - Different from traditional schema-first

   **Mitigation:**
   - Team has GraphQL experience
   - Pothos documentation is excellent
   - Start with simple examples

2. **Code-First Can Be Verbose**
   - More code than SDL for simple types

   **Mitigation:**
   - Use Pothos helpers and patterns
   - Verbosity brings type safety
   - Can use `exposFields` helper for simple cases

3. **TypeScript Package in Monorepo**
   - Mixed stack (ReScript + TypeScript)

   **Mitigation:**
   - TypeScript for server is pragmatic choice
   - Better tooling than ReScript GraphQL libraries
   - See [ADR-006](./006-react-admin-without-rescript.md) for mixed stack rationale

4. **SDL Export Step**
   - Need to export SDL for rescript-relay

   **Mitigation:**
   - Automated in server startup
   - Simple fs.writeFileSync
   - Can be part of build script

### Risks

1. **Pothos API Changes**
   - Library is evolving

   **Mitigation:**
   - Pothos is stable and actively maintained
   - Large community using it
   - Breaking changes are well-documented

2. **TypeScript/ReScript Boundary**
   - Schema in TypeScript, clients in ReScript

   **Mitigation:**
   - SDL is the contract between them
   - Both languages consume standard GraphQL
   - Type safety maintained via SDL

## Implementation Strategy

### Phase 1: Basic Setup (Week 2)

```typescript
// apps/api/src/schema/builder.ts
import SchemaBuilder from '@pothos/core';
import RelayPlugin from '@pothos/plugin-relay';

export const builder = new SchemaBuilder({
  plugins: [RelayPlugin],
  relayOptions: {
    clientMutationId: 'omit', // Simpler for now
    cursorType: 'String',
  },
});

// Define basic types
builder.queryType({});
builder.mutationType({});
```

### Phase 2: Define Types (Week 2-3)

```typescript
// apps/api/src/schema/types/Post.ts
import { builder } from '../builder';

builder.node('Post', {
  id: { resolve: (post) => post.id },
  loadOne: (id) => database.getPostById(id),
  fields: (t) => ({
    title: t.exposeString('title'),
    content: t.exposeString('content'),
    author: t.field({
      type: 'User',
      resolve: (post) => database.getUserById(post.authorId),
    }),
  }),
});
```

### Phase 3: Export SDL (Week 3)

```typescript
// apps/api/src/schema/index.ts
import { printSchema } from 'graphql';
import fs from 'fs';

export const schema = builder.toSchema();

// Export SDL for rescript-relay
if (process.env.NODE_ENV !== 'production') {
  fs.writeFileSync(
    path.join(__dirname, '../../../schema.graphql'),
    printSchema(schema)
  );
}
```

### Phase 4: Integrate with GraphQL Yoga (Week 3)

```typescript
// apps/api/src/server.ts
import { createYoga } from 'graphql-yoga';
import { schema } from './schema';

const yoga = createYoga({
  schema,
  context: createContext,
});
```

## Success Criteria

- ✅ Schema builds without TypeScript errors
- ✅ SDL exports correctly to `schema.graphql`
- ✅ Relay patterns (Node, connections) work correctly
- ✅ rescript-relay can generate types from exported SDL
- ✅ Resolvers are type-safe
- ✅ Easy to add new types and fields

## Related Decisions

- [ADR-001: GraphQL over REST](./001-graphql-over-rest.md) - Why GraphQL
- [ADR-003: ReScript Relay](./003-rescript-relay.md) - Why Relay (requires Relay-compliant schema)
- [ADR-006: React Admin](./006-react-admin-without-rescript.md) - Admin client (also uses this schema)

## References

- [Pothos Documentation](https://pothos-graphql.dev/)
- [Pothos Relay Plugin](https://pothos-graphql.dev/docs/plugins/relay)
- [Relay Specification](https://relay.dev/docs/guides/graphql-server-specification/)
- [Code-First vs Schema-First](https://www.prisma.io/blog/the-problems-of-schema-first-graphql-development-x1mn4cb0tyl3)

---

[← Back to ADR Index](./README.md)
