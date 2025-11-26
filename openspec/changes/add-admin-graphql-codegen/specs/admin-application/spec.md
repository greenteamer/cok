## ADDED Requirements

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

## MODIFIED Requirements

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
