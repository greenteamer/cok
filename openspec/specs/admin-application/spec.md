# admin-application Specification

## Purpose
TBD - created by archiving change add-react-admin-app. Update Purpose after archive.
## Requirements
### Requirement: React Admin Application

The system SHALL provide a React Admin-based web application for managing CoreOfKeen content and users.

#### Scenario: Admin app starts successfully
- **WHEN** the admin development server is started with `pnpm --filter admin dev`
- **THEN** the admin application runs on port 5173
- **AND** the React Admin dashboard is accessible at `http://localhost:5173`
- **AND** the app connects to the GraphQL API at `http://localhost:4000/graphql`

#### Scenario: Production build
- **WHEN** the command `pnpm --filter admin build` is run
- **THEN** the admin app is built for production
- **AND** static assets are generated in `apps/admin/dist/`
- **AND** the build completes without errors

#### Scenario: Admin dashboard displays
- **WHEN** an authenticated user accesses the admin app
- **THEN** the React Admin dashboard is displayed
- **AND** the navigation menu shows available resources
- **AND** the Material-UI theme is applied

### Requirement: User Management Resource

The system SHALL provide CRUD operations for managing users through the admin interface.

#### Scenario: View user list
- **WHEN** an admin navigates to the users resource
- **THEN** a paginated list of users is displayed
- **AND** the list includes user ID, username, email, and role
- **AND** pagination controls are available
- **AND** sorting by column is supported

#### Scenario: View user details
- **WHEN** an admin clicks on a user in the list
- **THEN** the user detail view is displayed
- **AND** all user fields are visible
- **AND** the view includes edit and delete actions

#### Scenario: Edit user
- **WHEN** an admin edits a user record
- **THEN** a form is displayed with current user data
- **AND** the form includes validation
- **AND** saving the form sends a GraphQL mutation
- **AND** the user list reflects the updated data

#### Scenario: Create new user
- **WHEN** an admin creates a new user
- **THEN** a creation form is displayed
- **AND** required fields are validated
- **AND** saving sends a GraphQL mutation
- **AND** the new user appears in the user list

#### Scenario: Delete user
- **WHEN** an admin deletes a user
- **THEN** a confirmation dialog is shown
- **AND** confirming sends a GraphQL mutation
- **AND** the user is removed from the list

### Requirement: Material-UI Integration

The system SHALL use Material-UI (MUI) for consistent, accessible UI components.

#### Scenario: MUI theme applied
- **WHEN** the admin app renders
- **THEN** Material-UI components are styled with the default theme
- **AND** the theme can be customized via MUI's theming system
- **AND** dark mode can be toggled if configured

#### Scenario: Responsive layout
- **WHEN** the admin app is viewed on different screen sizes
- **THEN** the layout adapts responsively
- **AND** mobile viewports show a collapsed sidebar
- **AND** desktop viewports show an expanded sidebar

### Requirement: Development Environment

The system SHALL support hot module replacement (HMR) for rapid development iteration and automatic TypeScript type generation.

#### Scenario: Code changes trigger HMR
- **WHEN** a source file in `apps/admin/src/` is modified
- **THEN** the changes are hot-reloaded in the browser
- **AND** the application state is preserved when possible
- **AND** the page does not require a full refresh

#### Scenario: TypeScript type checking
- **WHEN** the admin code is developed
- **THEN** TypeScript provides type checking
- **AND** IDE integration shows type errors
- **AND** `pnpm --filter @cok/admin type-check` validates types
- **AND** GraphQL operations use generated types for compile-time safety

#### Scenario: GraphQL schema changes detected
- **WHEN** the GraphQL API schema is modified while dev server is running
- **THEN** the codegen watch mode detects the schema change
- **AND** types are automatically regenerated
- **AND** TypeScript reports any type errors from schema changes
- **AND** the developer is notified if operations are no longer valid

### Requirement: GraphQL Type Generation

The system SHALL generate TypeScript types for all GraphQL operations used in the admin application.

#### Scenario: Types generated from schema
- **WHEN** the codegen tool runs
- **THEN** TypeScript types are generated from the GraphQL schema at `http://localhost:4000/graphql`
- **AND** types are written to `apps/admin/src/generated/graphql.ts`
- **AND** the generated file includes types for all queries and mutations

#### Scenario: Typed document nodes exported
- **WHEN** GraphQL operations are defined in `apps/admin/src/graphql/`
- **THEN** the codegen tool generates typed document nodes for each operation
- **AND** each document node exports type-safe variables and response types
- **AND** the types are compatible with `graphql-request` client

#### Scenario: Watch mode regenerates types
- **WHEN** the admin dev server is running with `pnpm --filter @cok/admin dev`
- **THEN** the codegen tool runs in watch mode
- **AND** types are automatically regenerated when GraphQL operations change
- **AND** types are automatically regenerated when the schema changes
- **AND** the Vite dev server hot-reloads with new types

#### Scenario: Production build includes codegen
- **WHEN** the command `pnpm --filter @cok/admin build` is run
- **THEN** the codegen tool runs before the Vite build
- **AND** types are generated if not already present
- **AND** the build fails if codegen fails (e.g., invalid operations)
- **AND** the production build includes type-safe GraphQL operations

