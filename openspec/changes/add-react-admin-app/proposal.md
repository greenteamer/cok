# Change: Add React Admin Application

## Why

CoreOfKeen needs an admin panel for managing content and users. Per ADR-006, React Admin provides rapid CRUD scaffolding without requiring ReScript bindings, enabling faster development for internal tools. The admin app will be deployed separately from the web client for clean separation and independent deployment.

## What Changes

- Create new `apps/admin` application using React Admin framework
- Implement custom GraphQL data provider to connect to existing API (`apps/api`)
- Add authentication with `authProvider` integration
- Implement user management resource (view, roles, permissions)
- Configure independent build and deployment pipeline
- Add Material-UI theming and responsive layouts

**Breaking Changes:**
- None (new capability, no existing functionality affected)

## Impact

**Affected Specs:**
- `admin-application` (NEW) - React Admin app with CRUD operations
- `graphql-client-integration` (NEW) - Custom GraphQL data provider
- `authentication` (NEW) - Admin authentication and authorization

**Affected Code:**
- `apps/admin/` (NEW) - Entire admin application
- `apps/api/` (MINIMAL) - May need to add admin-specific queries/mutations

**Related:**
- ADR-006: React Admin without ReScript (rationale for this change)
- `graphql-server` spec - Admin consumes this API
- `graphql-schema` spec - Admin queries/mutates this schema

**Dependencies:**
- Requires running GraphQL API (`apps/api`)
- Uses existing database and schema
- Future: authentication backend (user sessions, JWT, etc.)
