# ADR-006: React Admin without ReScript

**Status:** ✅ Accepted
**Date:** 2025-11-17
**Deciders:** Architecture Team

## Context

We need an admin panel for Core of Keen to handle CRUD operations for:
- Posts (create, edit, delete, publish)
- Users (view, manage roles)
- Resumes (view, edit)

### Requirements

1. **Rapid Development:** Need admin panel quickly (Phase 2, weeks 9-10)
2. **CRUD Scaffolding:** Standard create, read, update, delete operations
3. **GraphQL Integration:** Must connect to our GraphQL API ([ADR-001](./001-graphql-over-rest.md))
4. **Authentication:** Integrate with our auth system ([packages/auth](../PACKAGES.md#coreofkeenauth))
5. **Material Design:** Good default UI is acceptable
6. **Maintainability:** Easy to extend and customize

### Admin Panel Approaches

**Custom Built:**
- Build from scratch with ReScript + React
- Full control over implementation
- Requires writing all CRUD logic

**Admin Framework:**
- Use existing admin framework
- Scaffolding and UI out of the box
- Faster development

## Decision

**We will use React Admin (JavaScript/TypeScript) for the admin panel, NOT ReScript.**

### Why React Admin?

1. **Mature, Production-Ready Framework**
   ```jsx
   // Full admin panel in < 100 lines
   import { Admin, Resource, ListGuesser } from 'react-admin';
   import { dataProvider } from './dataProvider';

   const App = () => (
     <Admin dataProvider={dataProvider}>
       <Resource name="posts" list={PostList} edit={PostEdit} create={PostCreate} />
       <Resource name="users" list={UserList} />
     </Admin>
   );
   ```

2. **CRUD Scaffolding Out of the Box**
   - List views with pagination
   - Edit forms with validation
   - Create forms
   - Delete functionality
   - Filtering and sorting
   - Bulk actions

3. **Custom Data Provider for GraphQL**
   ```typescript
   // apps/web/src/admin/dataProvider.ts
   import { DataProvider } from 'react-admin';

   export const dataProvider: DataProvider = {
     getList: async (resource, params) => {
       const { data } = await graphqlClient.query({
         query: GET_LIST_QUERY,
         variables: { ...params },
       });
       return { data: data.posts, total: data.totalCount };
     },
     // ... other CRUD methods
   };
   ```

4. **Material-UI Styling Included**
   - Professional look out of the box
   - No need to build custom UI
   - Customizable with MUI theming

5. **Large Ecosystem**
   - Many plugins available
   - Active community
   - Well-documented
   - Battle-tested in production

6. **No ReScript Bindings Needed**
   - Use JavaScript/TypeScript directly
   - No time spent creating/maintaining bindings
   - Leverage mature tooling

### Why NOT ReScript for Admin?

1. **No Existing ReScript Bindings**
   - React Admin has no official ReScript bindings
   - Would need to create custom bindings (weeks of work)
   - Bindings would need maintenance

2. **Admin is Internal Tool**
   - Not public-facing (less critical than client app)
   - Used by small number of users (admins only)
   - Performance less critical
   - Type safety less critical (internal tool)

3. **Simplicity Wins**
   - Admin panel is not core to the product
   - Faster to build in React Admin's native language
   - Focus ReScript efforts on client app (user-facing)

4. **Mixed Stack is Acceptable**
   - Server already uses TypeScript (Pothos, [ADR-005](./005-code-first-pothos-schema.md))
   - Adding JS/TS admin is pragmatic
   - Monorepo supports multiple languages

## Alternatives Considered

### Alternative 1: Custom ReScript Admin

**Example:**
```rescript
// Build everything from scratch
@react.component
let make = () => {
  let {posts} = PostsQuery.use(~variables=(), ())

  <div>
    <table>
      {posts->Array.map(post =>
        <tr key={post.id}>
          <td>{React.string(post.title)}</td>
          <td><EditButton postId={post.id} /></td>
          <td><DeleteButton postId={post.id} /></td>
        </tr>
      )->React.array}
    </table>
  </div>
}
```

**Pros:**
- Full ReScript stack
- Complete control
- Type-safe throughout

**Cons:**
- ❌ Need to build all CRUD logic from scratch
- ❌ Need to build list views, forms, pagination, etc.
- ❌ Weeks of development time
- ❌ Ongoing maintenance burden
- ❌ Reinventing the wheel

**Verdict:** ❌ Too much work for internal tool

### Alternative 2: React Admin with ReScript Bindings

**Example:**
```rescript
// Create bindings for React Admin
module Admin = {
  @react.component @module("react-admin")
  external make: (
    ~dataProvider: dataProvider,
    ~children: React.element,
  ) => React.element = "Admin"
}

// Use bindings
<Admin dataProvider={dataProvider}>
  <Resource name="posts" list={PostList} />
</Admin>
```

**Pros:**
- Full ReScript stack
- Leverage React Admin features

**Cons:**
- ❌ Need to create comprehensive bindings (100+ functions)
- ❌ Bindings need maintenance as React Admin updates
- ❌ Complex API to bind
- ❌ Weeks of binding work
- ❌ Limited community support for bindings

**Verdict:** ❌ Too much overhead for benefit gained

### Alternative 3: Refine (TypeScript Admin Framework)

**Pros:**
- TypeScript-first admin framework
- Similar to React Admin
- Good GraphQL support

**Cons:**
- ❌ Less mature than React Admin
- ❌ Smaller community
- ❌ Still requires JS/TS (not ReScript)
- ❌ Less documentation

**Verdict:** ❌ React Admin is more mature

### Alternative 4: AdminJS (Node.js Admin Panel)

**Pros:**
- Built for Node.js
- Auto-generates admin from database

**Cons:**
- ❌ Designed for REST APIs (not GraphQL)
- ❌ Less flexible than React Admin
- ❌ Separate application (not in monorepo)
- ❌ Less customizable

**Verdict:** ❌ Not suitable for GraphQL API

## Consequences

### Positive

1. **Rapid Development**
   - Admin panel in days, not weeks
   - CRUD operations out of the box
   - Focus on customization, not basics

2. **Feature-Rich Out of the Box**
   ```jsx
   // Automatic features:
   <List>
     <Datagrid>
       <TextField source="title" />
       <DateField source="createdAt" />
       <EditButton />
       <DeleteButton />
     </Datagrid>
   </List>
   ```
   - Pagination
   - Sorting
   - Filtering
   - Bulk actions
   - Form validation

3. **Professional UI**
   - Material-UI design
   - Responsive by default
   - Accessible
   - No need to design from scratch

4. **Custom Data Provider Flexibility**
   ```typescript
   // Full control over GraphQL queries
   const dataProvider: DataProvider = {
     getList: async (resource, params) => {
       // Custom GraphQL query for each resource
       const query = resource === 'posts' ? GET_POSTS : GET_USERS;
       return await executeQuery(query, params);
     },
   };
   ```

5. **Easy Authentication Integration**
   ```typescript
   const authProvider: AuthProvider = {
     login: async ({ username, password }) => {
       // Use existing auth logic
       const { token } = await loginMutation({ username, password });
       localStorage.setItem('token', token);
     },
     checkAuth: () => {
       return localStorage.getItem('token') ? Promise.resolve() : Promise.reject();
     },
   };
   ```

6. **Extensible**
   - Can add custom pages
   - Can customize any component
   - Can add custom actions

### Negative

1. **Mixed Stack in Monorepo**
   - ReScript (client/mobile)
   - TypeScript (server + admin)
   - JavaScript (potentially in admin)

   **Mitigation:**
   - Monorepo supports mixed languages
   - Clear boundaries: client vs server vs admin
   - Each uses best-in-class tools for its domain

2. **Less Type Safety in Admin**
   - JavaScript/TypeScript less strict than ReScript
   - Runtime errors possible

   **Mitigation:**
   - Admin is internal tool (lower risk)
   - TypeScript provides some type safety
   - Can add Zod validation for runtime safety

3. **Learning React Admin**
   - Need to learn React Admin concepts
   - Different from custom React development

   **Mitigation:**
   - React Admin has excellent documentation
   - Concepts are intuitive (Resources, DataProvider, etc.)
   - Saves time vs building from scratch

4. **Bundle Size**
   - React Admin is larger than custom solution
   - Material-UI adds to bundle size

   **Mitigation:**
   - Admin is for authenticated users only
   - Not performance-critical
   - Can lazy-load admin bundle

### Risks

1. **React Admin Updates**
   - Breaking changes in major versions

   **Mitigation:**
   - Pin to specific version
   - Review changelogs before upgrading
   - Large community helps with migrations

2. **GraphQL Data Provider Complexity**
   - Mapping React Admin conventions to GraphQL

   **Mitigation:**
   - Use existing examples (`ra-data-graphql`)
   - Community has solved this problem
   - Custom data provider gives full control

3. **Customization Limits**
   - Might hit limits of React Admin's flexibility

   **Mitigation:**
   - React Admin is very extensible
   - Can always eject to custom components
   - Worst case: rebuild specific pages (not entire admin)

## Implementation Strategy

### Phase 2, Week 9: Setup (1-2 days)

```typescript
// Install dependencies
pnpm add react-admin ra-data-graphql

// Create admin entry point
// apps/web/src/admin/index.tsx
import { Admin, Resource } from 'react-admin';
import { dataProvider } from './dataProvider';
import { authProvider } from './authProvider';

const App = () => (
  <Admin dataProvider={dataProvider} authProvider={authProvider}>
    {/* Resources added next */}
  </Admin>
);
```

### Phase 2, Week 9-10: Implement Resources (3-4 days)

```typescript
// apps/web/src/admin/resources/posts.tsx
export const PostList = () => (
  <List>
    <Datagrid>
      <TextField source="title" />
      <TextField source="status" />
      <DateField source="createdAt" />
      <EditButton />
      <DeleteButton />
    </Datagrid>
  </List>
);

export const PostEdit = () => (
  <Edit>
    <SimpleForm>
      <TextInput source="title" />
      <TextInput source="content" multiline />
      <SelectInput source="status" choices={[...]} />
    </SimpleForm>
  </Edit>
);
```

### Phase 2, Week 10: Custom Data Provider (2-3 days)

```typescript
// apps/web/src/admin/dataProvider.ts
import { DataProvider } from 'react-admin';
import { GraphQLClient } from 'graphql-request';

const client = new GraphQLClient('/graphql');

export const dataProvider: DataProvider = {
  getList: async (resource, params) => {
    const { page, perPage } = params.pagination;
    const { field, order } = params.sort;

    const query = `
      query GetList($offset: Int, $limit: Int) {
        ${resource}(offset: $offset, limit: $limit) {
          id
          ...fields
        }
      }
    `;

    const data = await client.request(query, {
      offset: (page - 1) * perPage,
      limit: perPage,
    });

    return {
      data: data[resource],
      total: data[`${resource}Count`],
    };
  },
  // ... implement other methods
};
```

## Placement in Monorepo

**Option A: Inside apps/web (Recommended for Phase 2)**
```
apps/web/
├── src/
│   ├── client/      # ReScript client
│   └── admin/       # React Admin (JS/TS)
```

**Pros:** Single deployment, shared auth

**Option B: Separate apps/admin (Future)**
```
apps/
├── web/             # Client only
└── admin/           # Admin only
```

**Pros:** Independent deployment, clearer separation

**Decision:** Start with Option A, extract to Option B if needed

## Success Criteria

- ✅ Admin panel deployed in Phase 2
- ✅ CRUD operations work for all resources
- ✅ Authentication integrated
- ✅ Custom data provider connects to GraphQL API
- ✅ Development time < 1 week
- ✅ Easy to add new resources

## Related Decisions

- [ADR-001: GraphQL over REST](./001-graphql-over-rest.md) - Admin uses same GraphQL API
- [ADR-002: Monorepo Structure](./002-monorepo-structure.md) - Mixed stack acceptable in monorepo
- [ADR-003: ReScript Relay](./003-rescript-relay.md) - For client, NOT admin
- [ADR-005: Code-First Pothos](./005-code-first-pothos-schema.md) - Admin consumes this schema

## References

- [React Admin Documentation](https://marmelab.com/react-admin/)
- [React Admin GraphQL Data Provider](https://marmelab.com/react-admin/DataProviderList.html#graphql)
- [React Admin GitHub](https://github.com/marmelab/react-admin)
- [Building a GraphQL Admin](https://marmelab.com/blog/2020/09/29/react-admin-graphql.html)

---

[← Back to ADR Index](./README.md)
