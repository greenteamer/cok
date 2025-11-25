# Design: React Admin Application

## Context

CoreOfKeen requires an admin interface for managing content and users. Per ADR-006, we've decided to use React Admin (JavaScript/TypeScript) rather than building a custom admin panel in ReScript. This change implements a separate admin application (`apps/admin`) that connects to the existing GraphQL API (`apps/api`).

**Key Constraints:**

- Must connect to existing GraphQL API without modifying API architecture
- Must support authentication and authorization
- Must be maintainable by developers familiar with React/TypeScript ecosystem
- Must provide rapid CRUD scaffolding for internal tools
- Deployed separately from the main web client

**Stakeholders:**

- Admin users (content editors, user managers)
- Development team (maintaining admin code)
- API backend (minimal impact on existing schema)

## Goals / Non-Goals

**Goals:**

- Provide a functional admin panel for user management
- Integrate seamlessly with existing GraphQL API
- Implement authentication with token-based auth
- Use Material-UI for consistent, professional UI
- Support independent deployment from web client
- Enable rapid addition of new resources in the future

**Non-Goals:**

- ReScript bindings for React Admin (per ADR-006)
- Real-time updates (no subscriptions initially)
- Advanced analytics or dashboards (defer to future)
- Mobile-optimized admin UI (desktop-first)
- Offline capabilities

## Decisions

### Decision 1: Separate Application (`apps/admin`)

**Choice:** Create `apps/admin` as an independent application, not nested within `apps/web`.

**Rationale:**

- Clean separation of concerns (admin vs public web)
- Independent deployment pipeline
- Different audiences and requirements
- Per ADR-006, this is the recommended future approach
- Avoids coupling admin routes with web SSR logic

**Alternatives Considered:**

- Nest admin inside `apps/web/src/admin/`: Would share deployment but couple two separate concerns. ADR-006 suggests starting this way but extracting later. Since we're building fresh, go directly to separate app.

**Trade-offs:**

- **Pro:** Clear boundaries, independent versioning
- **Con:** Slightly more deployment complexity (two apps)

### Decision 2: Vite for Build Tool

**Choice:** Use Vite as the build tool and dev server for the admin app.

**Rationale:**

- Fast HMR for development productivity
- Native ESM support (aligns with project's ESM-first approach)
- Simple configuration for React + TypeScript
- Modern standard for React applications
- Official React Admin examples use Vite

**Alternatives Considered:**

- Webpack: Slower, more complex configuration
- Create React App: Deprecated, not recommended
- Next.js: Overkill for admin SPA, no SSR needed

**Trade-offs:**

- **Pro:** Fast builds, excellent DX
- **Con:** None significant

### Decision 3: graphql-request for GraphQL Client

**Choice:** Use `graphql-request` as the GraphQL client library.

**Rationale:**

- Minimal, lightweight GraphQL client
- Simple API for queries and mutations
- TypeScript support
- No heavy dependencies (vs Apollo Client)
- Sufficient for admin panel needs (no caching, subscriptions)

**Alternatives Considered:**

- Apollo Client: Feature-rich but heavy, overkill for admin
- urql: Good balance but more complexity than needed
- Relay: Used by ReScript clients, but unnecessary here

**Trade-offs:**

- **Pro:** Lightweight, easy to integrate with custom data provider
- **Con:** No built-in caching (acceptable for admin panel)

### Decision 4: Custom Data Provider

**Choice:** Implement a custom React Admin data provider that translates React Admin conventions to GraphQL.

**Rationale:**

- Full control over GraphQL query structure
- Adapt to CoreOfKeen's specific schema conventions
- Handle Relay-compliant patterns (if API uses connections)
- No reliance on generic GraphQL data provider libraries

**Alternatives Considered:**

- Use `ra-data-graphql`: Generic, might not fit our schema
- Use `ra-data-simple-rest`: Wrong protocol (we use GraphQL)

**Trade-offs:**

- **Pro:** Tailored to our API, no unnecessary abstractions
- **Con:** More initial code to write (~200-300 lines)

### Decision 5: Token-Based Authentication (localStorage)

**Choice:** Store authentication tokens in localStorage and include them in GraphQL request headers.

**Rationale:**

- Simple implementation for internal admin tool
- Persists across browser sessions
- Compatible with JWT or opaque tokens
- Standard approach for React Admin

**Alternatives Considered:**

- Cookies with httpOnly: More secure but requires backend cookie handling
- Session storage: Doesn't persist across tabs/sessions
- In-memory only: Requires re-login frequently

**Trade-offs:**

- **Pro:** Simple, standard approach
- **Con:** Vulnerable to XSS (mitigated: admin is internal tool, limited users)

**Security Notes:**

- Admin app will be deployed on separate subdomain (e.g., `admin.coreofkeen.com`)
- Access restricted to authenticated users only
- HTTPS required in production
- Consider httpOnly cookies in future if security requirements increase

### Decision 6: Material-UI (MUI) Styling

**Choice:** Use Material-UI as the component library and styling system.

**Rationale:**

- React Admin's default UI framework
- Professional, consistent design out of the box
- Extensive component library
- Accessible by default
- Can customize theme if needed

**Alternatives Considered:**

- Custom CSS: Too much work, reinventing the wheel
- Tailwind CSS: Doesn't integrate well with React Admin
- Ant Design: Not React Admin's default

**Trade-offs:**

- **Pro:** Zero design work, production-ready UI
- **Con:** Larger bundle size (acceptable for admin)

## Architecture

### Component Structure

```
apps/admin/
├── src/
│   ├── main.tsx                 # Entry point
│   ├── App.tsx                  # Main <Admin> component
│   ├── authProvider/
│   │   └── index.ts             # Auth provider implementation
│   ├── dataProvider/
│   │   ├── index.ts             # Data provider implementation
│   │   └── transforms.ts        # Response transformations
│   ├── graphql/
│   │   ├── client.ts            # GraphQL client config
│   │   ├── queries/
│   │   │   └── users.ts         # User queries
│   │   └── mutations/
│   │       └── users.ts         # User mutations
│   ├── resources/
│   │   └── users/
│   │       ├── UserList.tsx     # List view
│   │       ├── UserShow.tsx     # Detail view
│   │       ├── UserEdit.tsx     # Edit form
│   │       └── UserCreate.tsx   # Create form
│   ├── pages/
│   │   └── Login.tsx            # Custom login page
│   └── theme.ts                 # MUI theme customization (optional)
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### Data Flow

```
User Action (e.g., click "Edit User")
    ↓
React Admin Component (UserEdit)
    ↓
Data Provider Method (update)
    ↓
GraphQL Client (graphql-request)
    ↓
HTTP Request with Auth Token
    ↓
GraphQL API (apps/api)
    ↓
Database (SQLite)
    ↓
Response ← ← ←
    ↓
Data Provider Transform
    ↓
React Admin Update UI
```

### Authentication Flow

```
1. User visits admin app
2. Auth Provider checks localStorage for token
3. No token? → Redirect to login page
4. User submits credentials
5. Auth Provider sends GraphQL mutation (login)
6. API validates credentials, returns token
7. Auth Provider stores token in localStorage
8. Redirect to dashboard
9. Subsequent requests include token in Authorization header
10. API validates token on each request
```

### API Integration Points

**Queries Needed (apps/api):**

- `users(limit: Int, offset: Int, sort: String): [User!]!`
- `usersCount: Int!` (for pagination)
- `user(id: ID!): User`

**Mutations Needed (apps/api):**

- `loginAdmin(username: String!, password: String!): LoginPayload!`
- `createUser(input: CreateUserInput!): User!`
- `updateUser(id: ID!, input: UpdateUserInput!): User!`
- `deleteUser(id: ID!): DeletePayload!`

**Types Needed:**

```graphql
type User {
  id: ID!
  username: String!
  email: String!
  role: String!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type LoginPayload {
  token: String!
  user: User!
}

input CreateUserInput {
  username: String!
  email: String!
  password: String!
  role: String!
}

input UpdateUserInput {
  username: String
  email: String
  password: String
  role: String
}

type DeletePayload {
  id: ID!
  success: Boolean!
}
```

## Risks / Trade-offs

### Risk 1: GraphQL Schema Gaps

**Risk:** Existing GraphQL schema may not have all required queries/mutations for admin operations.

**Mitigation:**

- Review current schema during task 8 (API Backend Additions)
- Add missing queries/mutations incrementally
- Keep changes minimal and focused on admin needs
- Test with GraphQL playground before integrating

### Risk 2: Authentication Backend Not Yet Implemented

**Risk:** Admin authentication assumes a login mutation and token validation, which may not exist yet.

**Mitigation:**

- Stub out auth provider to return mock token initially
- Implement backend authentication in parallel or as a prerequisite
- Document auth requirements clearly in tasks
- Can defer to separate change if needed (per user's preference)

### Risk 3: Mixed Stack Complexity

**Risk:** Developers need to context-switch between ReScript (clients) and TypeScript (admin/server).

**Mitigation:**

- Per ADR-006, this trade-off is accepted for pragmatic reasons
- Admin is low-frequency code changes (add resources, tweak UI)
- Documentation separates concerns clearly
- TypeScript is widely known, easier to onboard

### Risk 4: React Admin Version Compatibility

**Risk:** React Admin updates may introduce breaking changes.

**Mitigation:**

- Pin to specific React Admin version (e.g., `react-admin@^5.0.0`)
- Review changelogs before upgrading
- Large community helps with migration guides

### Risk 5: Performance with Large Datasets

**Risk:** Admin list views may be slow with large user counts.

**Mitigation:**

- Implement pagination in GraphQL queries
- Add search/filtering capabilities in future
- Admin is internal tool, acceptable latency
- Optimize queries if needed (indexes, connection patterns)

## Migration Plan

**No migration needed** (new capability, not replacing existing functionality).

**Rollout Plan:**

1. Develop admin app in `apps/admin`
2. Add required GraphQL queries/mutations to API
3. Test locally with development API
4. Deploy admin app to staging environment
5. Validate authentication and CRUD operations
6. Deploy to production (separate subdomain)
7. Grant access to admin users

**Rollback Plan:**

- If admin app has critical issues, simply don't deploy or undeploy
- No impact on existing web client or API (independent app)
- Can iterate in development without affecting production

## Open Questions

1. **What authentication mechanism will the API use?**
   - JWT tokens? Opaque session tokens?
   - Token expiry and refresh strategy?
   - **Confirmed: JWT tokens with expiration time. Logout when expired**
   - **Resolution needed before task 5 (Authentication Implementation)**

2. **Does the API already have user CRUD operations?**
   - If not, do we implement them as part of this change or separately?
   - **Confirmed: lets do it separetely**
   - **Resolution needed during task 8 (API Backend Additions)**

3. **What user roles/permissions should the admin support?**
   - Simple role field (admin, editor, viewer)?
   - Fine-grained permissions system?
   - **Confirmed: Only admin have access to admin panel**
   - **Can defer to future change, start with basic role field**

4. **Should the admin app support other resources beyond users initially?**
   - User indicated "Users" only for initial version
   - Posts, resume, projects deferred to future
   - **Confirmed: Users only for this change**

5. **What is the production deployment strategy?**
   - Separate subdomain (admin.coreofkeen.com)?
   - Static hosting (e.g., Netlify, Vercel) or server deployment?
   - **Confirmed: will be a separate subdomain and server deployment**
   - **Can be decided during deployment planning, not blocking development**

## Related Decisions

- **ADR-006:** React Admin without ReScript (rationale for this entire approach)
- **ADR-001:** GraphQL over REST (admin consumes GraphQL API)
- **ADR-002:** Monorepo Structure (admin as separate app in monorepo)
- **ADR-005:** Code-First Pothos Schema (admin queries this schema)
