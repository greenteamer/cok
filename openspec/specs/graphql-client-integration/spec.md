# graphql-client-integration Specification

## Purpose
TBD - created by archiving change add-react-admin-app. Update Purpose after archive.
## Requirements
### Requirement: Custom GraphQL Data Provider

The system SHALL implement a custom React Admin data provider that translates React Admin's data conventions to GraphQL queries and mutations with full TypeScript type safety.

#### Scenario: getList operation
- **WHEN** React Admin requests a list of resources (e.g., `getList('users', params)`)
- **THEN** the data provider sends a GraphQL query to fetch the resource list
- **AND** the query includes pagination parameters (offset, limit)
- **AND** the query includes sort parameters if specified
- **AND** the response is transformed to React Admin's expected format: `{ data: [...], total: N }`
- **AND** the response data is type-safe using generated GraphQL types

#### Scenario: getOne operation
- **WHEN** React Admin requests a single resource (e.g., `getOne('users', { id: '123' })`)
- **THEN** the data provider sends a GraphQL query to fetch the specific resource
- **AND** the response is transformed to: `{ data: {...} }`
- **AND** the response data is type-safe using generated GraphQL types

#### Scenario: getMany operation
- **WHEN** React Admin requests multiple resources by IDs
- **THEN** the data provider sends a GraphQL query with an ID filter
- **AND** the response returns an array of resources
- **AND** the response is transformed to: `{ data: [...] }`
- **AND** the response data is type-safe using generated GraphQL types

#### Scenario: create operation
- **WHEN** React Admin creates a new resource (e.g., `create('users', { data: {...} })`)
- **THEN** the data provider sends a GraphQL mutation to create the resource
- **AND** the mutation includes all required fields
- **AND** the response returns the newly created resource
- **AND** the response is transformed to: `{ data: {...} }`
- **AND** the mutation variables and response are type-safe using generated GraphQL types

#### Scenario: update operation
- **WHEN** React Admin updates a resource (e.g., `update('users', { id, data })`)
- **THEN** the data provider sends a GraphQL mutation to update the resource
- **AND** the mutation includes the resource ID and updated fields
- **AND** the response returns the updated resource
- **AND** the response is transformed to: `{ data: {...} }`
- **AND** the mutation variables and response are type-safe using generated GraphQL types

#### Scenario: delete operation
- **WHEN** React Admin deletes a resource (e.g., `delete('users', { id })`)
- **THEN** the data provider sends a GraphQL mutation to delete the resource
- **AND** the mutation includes the resource ID
- **AND** the response confirms deletion
- **AND** the response is transformed to: `{ data: {...} }`
- **AND** the mutation variables and response are type-safe using generated GraphQL types

### Requirement: GraphQL Client Configuration

The system SHALL configure a GraphQL client for communicating with the CoreOfKeen API.

#### Scenario: GraphQL client initialized
- **WHEN** the admin app starts
- **THEN** a GraphQL client is initialized with the API endpoint URL
- **AND** the client is configured with default headers
- **AND** the client handles network errors gracefully

#### Scenario: API endpoint configuration
- **WHEN** the admin app is built
- **THEN** the GraphQL API endpoint is configurable via environment variables
- **AND** development mode uses `http://localhost:4000/graphql` by default
- **AND** production mode uses the configured production API URL

#### Scenario: Request error handling
- **WHEN** a GraphQL request fails (network error, server error)
- **THEN** the data provider catches the error
- **AND** React Admin displays an error notification
- **AND** the error includes a user-friendly message

### Requirement: Query and Mutation Definitions

The system SHALL define GraphQL queries and mutations for each resource managed by the admin panel.

#### Scenario: User list query
- **WHEN** the data provider fetches a list of users
- **THEN** it executes a GraphQL query with fields: `id`, `username`, `email`, `role`, `createdAt`
- **AND** the query includes pagination arguments
- **AND** the query returns a connection or list result

#### Scenario: User detail query
- **WHEN** the data provider fetches a single user
- **THEN** it executes a GraphQL query with the user ID
- **AND** the query returns all user fields needed for display and editing

#### Scenario: Create user mutation
- **WHEN** the data provider creates a new user
- **THEN** it executes a GraphQL mutation with input fields: `username`, `email`, `password`, `role`
- **AND** the mutation returns the created user with its ID

#### Scenario: Update user mutation
- **WHEN** the data provider updates a user
- **THEN** it executes a GraphQL mutation with the user ID and updated fields
- **AND** the mutation returns the updated user

#### Scenario: Delete user mutation
- **WHEN** the data provider deletes a user
- **THEN** it executes a GraphQL mutation with the user ID
- **AND** the mutation returns a success confirmation or the deleted user ID

### Requirement: GraphQL Typed Document Nodes

The system SHALL use typed document nodes for all GraphQL operations to provide compile-time type safety.

#### Scenario: Typed document node imports
- **WHEN** a GraphQL operation is defined in `apps/admin/src/graphql/queries/` or `apps/admin/src/graphql/mutations/`
- **THEN** the operation exports a typed document node from the generated types
- **AND** the document node includes TypeScript types for variables
- **AND** the document node includes TypeScript types for the response data
- **AND** the document node is compatible with `graphql-request` client

#### Scenario: Type-safe GraphQL requests
- **WHEN** the data provider executes a GraphQL operation
- **THEN** TypeScript enforces correct variable types at compile time
- **AND** TypeScript infers the response type automatically
- **AND** IDE autocomplete provides suggestions for available fields
- **AND** type errors are caught before runtime

#### Scenario: Invalid operation detection
- **WHEN** a GraphQL operation references a field not in the schema
- **THEN** the codegen tool fails with a validation error
- **AND** the error message indicates which operation and field is invalid
- **AND** the build process fails until the operation is corrected
- **AND** developers are notified immediately during watch mode

#### Scenario: Schema evolution safety
- **WHEN** the GraphQL API schema removes or renames a field
- **THEN** TypeScript reports type errors for operations using that field
- **AND** the admin build fails until operations are updated
- **AND** developers receive clear error messages indicating what changed
- **AND** the codegen tool prevents runtime errors from schema changes

