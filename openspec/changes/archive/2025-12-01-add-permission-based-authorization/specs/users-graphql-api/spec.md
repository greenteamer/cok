# users-graphql-api Specification

## Purpose

Defines the GraphQL API for user management operations, including user type definition, query operations, and admin-protected mutation operations.

## ADDED Requirements

### Requirement: User GraphQL Type

The system SHALL define a User object type in the GraphQL schema with all user fields.

#### Scenario: User type definition
- **WHEN** the GraphQL schema is introspected
- **THEN** a User object type exists with the following fields:
  - `id` (ID!, non-nullable)
  - `name` (String!, non-nullable)
  - `email` (String!, non-nullable)
  - `role` (UserRole!, non-nullable enum)
  - `createdAt` (String!, non-nullable)
  - `updatedAt` (String!, non-nullable)
- **AND** the password_hash field is NOT exposed in GraphQL (security)

#### Scenario: UserRole enum definition
- **WHEN** the GraphQL schema is introspected
- **THEN** a UserRole enum type exists
- **AND** it includes the values: USER, ADMIN
- **AND** these values match the database role column check constraint

### Requirement: User Query Operations (Public)

The system SHALL provide GraphQL queries for retrieving users WITHOUT authentication requirements.

#### Scenario: Query users list (public)
- **WHEN** the users query is executed without authentication
- **THEN** a list of User objects is returned
- **AND** sensitive fields (password_hash) are not included
- **AND** no authorization check is performed (public endpoint)

#### Scenario: Query single user by ID (public)
- **WHEN** the user(id: ID!) query is executed without authentication
- **THEN** the User with the matching ID is returned
- **OR** null is returned if no user exists with that ID
- **AND** no authorization check is performed

#### Scenario: Query users count (public)
- **WHEN** the usersCount query is executed without authentication
- **THEN** the total number of users is returned as an integer
- **AND** no authorization check is performed

### Requirement: User Mutation Authorization

The system SHALL enforce admin-only authorization on all user mutations using the centralized authorization system.

#### Scenario: Create user requires admin role
- **WHEN** the createUser mutation is executed
- **THEN** the resolver calls `authorize(ctx.user, ["user", "create"])`
- **AND** authorization is checked BEFORE any database operations
- **AND** the mutation proceeds only if authorization returns Ok(user)

#### Scenario: Update user requires admin role
- **WHEN** the updateUser mutation is executed
- **THEN** the resolver calls `authorize(ctx.user, ["user", "update"])`
- **AND** authorization is checked BEFORE any database operations

#### Scenario: Delete user requires admin role
- **WHEN** the deleteUser mutation is executed
- **THEN** the resolver calls `authorize(ctx.user, ["user", "delete"])`
- **AND** authorization is checked BEFORE any database operations

### Requirement: User Mutation Operations

The system SHALL provide GraphQL mutations for creating, updating, and deleting users (admin-only).

#### Scenario: Create user with admin authentication succeeds
- **WHEN** an ADMIN user executes createUser mutation
- **AND** provides valid input (name, email, password, role)
- **THEN** authorization check passes
- **AND** a new user is created in the database
- **AND** the created User is returned with a generated ID
- **AND** password is hashed before storage
- **AND** created_at and updated_at timestamps are set

#### Scenario: Create user without authentication fails
- **WHEN** an unauthenticated user executes createUser mutation
- **THEN** authorization returns Error(InvalidCredentials)
- **AND** the mutation throws error "Authentication required"
- **AND** no user is created in the database

#### Scenario: Create user as non-admin fails
- **WHEN** a USER role user executes createUser mutation
- **THEN** authorization returns Error(InsufficientPermissions)
- **AND** the mutation throws error "Access denied: Insufficient permissions"
- **AND** no user is created

#### Scenario: Update user as admin succeeds
- **WHEN** an ADMIN user executes updateUser mutation
- **AND** provides valid user ID and update fields
- **THEN** authorization check passes
- **AND** the specified user fields are updated
- **AND** updated_at is automatically set to current timestamp
- **AND** the updated User is returned

#### Scenario: Update user without authentication fails
- **WHEN** an unauthenticated user executes updateUser mutation
- **THEN** the mutation fails with "Authentication required" error
- **AND** no database changes occur

#### Scenario: Update user as non-admin fails
- **WHEN** a USER role user executes updateUser mutation (even updating own account)
- **THEN** the mutation fails with "Access denied: Insufficient permissions" error
- **AND** no database changes occur

#### Scenario: Delete user as admin succeeds
- **WHEN** an ADMIN user executes deleteUser mutation
- **AND** provides a valid user ID
- **THEN** authorization check passes
- **AND** the user is removed from the database
- **AND** a DeletePayload is returned with success = true and the deleted user's ID

#### Scenario: Delete user without authentication fails
- **WHEN** an unauthenticated user executes deleteUser mutation
- **THEN** the mutation fails with "Authentication required" error
- **AND** no database changes occur

#### Scenario: Delete user as non-admin fails
- **WHEN** a USER role user executes deleteUser mutation
- **THEN** the mutation fails with "Access denied: Insufficient permissions" error
- **AND** no database changes occur

### Requirement: User Input Types

The system SHALL define input types for creating and updating users.

#### Scenario: CreateUserInput definition
- **WHEN** the GraphQL schema is introspected
- **THEN** a CreateUserInput input type exists with fields:
  - `name` (String!, required)
  - `email` (String!, required)
  - `password` (String!, required)
  - `role` (UserRole, optional, defaults to USER)

#### Scenario: UpdateUserInput definition
- **WHEN** the GraphQL schema is introspected
- **THEN** an UpdateUserInput input type exists
- **AND** all fields are optional (name, email, password, role)
- **AND** at least one field must be provided for the update to succeed

### Requirement: Error Messages

The system SHALL provide clear, secure error messages for authorization failures.

#### Scenario: Authentication error message
- **WHEN** a mutation fails due to missing authentication
- **THEN** the error message is "Authentication required"
- **AND** the message does NOT reveal:
  - Which specific permission was required
  - User IDs or resource IDs
  - Internal system details

#### Scenario: Authorization error message
- **WHEN** a mutation fails due to insufficient permissions
- **THEN** the error message is "Access denied: Insufficient permissions"
- **AND** the message does NOT reveal:
  - The user's current role
  - Which role is required
  - Internal authorization logic

### Requirement: Login Operation (Existing)

The system SHALL maintain existing login functionality for admin users.

#### Scenario: Login admin mutation (pre-existing)
- **WHEN** the loginAdmin mutation is executed
- **THEN** it validates credentials using existing logic
- **AND** it already has admin role check (pre-existing authorization)
- **AND** returns a JWT token on success
- **AND** this mutation's authorization logic is NOT changed by this spec
