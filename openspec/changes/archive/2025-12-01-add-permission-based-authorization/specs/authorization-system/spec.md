# authorization-system Specification

## Purpose

Provides a centralized, type-safe authorization system for the CoreOfKeen application using ReScript polymorphic variants and ABAC (Attribute-Based Access Control) patterns. This system enables consistent permission checking across all API layers with compile-time safety.

## ADDED Requirements

### Requirement: Permission Type System

The system SHALL define a type-safe permission model using ReScript polymorphic variants.

#### Scenario: Permission types defined
- **WHEN** the authorization system is compiled
- **THEN** the following types exist in Auth_Types.res:
  - `action` - polymorphic variant: `[#create | #update | #delete]`
  - `resourceType` - polymorphic variant: `[#post | #user]`
  - `permission` - tuple type: `(resourceType, action)`
  - `resourceContext` - record type with `resourceType` and `ownerId` fields
- **AND** all types are annotated with `@genType` for TypeScript export

#### Scenario: TypeScript types generated
- **WHEN** ReScript code is compiled with genType
- **THEN** TypeScript definition files are generated
- **AND** `resourceType` maps to TypeScript union `"post" | "user"`
- **AND** `action` maps to TypeScript union `"create" | "update" | "delete"`
- **AND** `permission` maps to TypeScript tuple `[ResourceType, Action]`
- **AND** `resourceContext` maps to TypeScript interface with correct field types

#### Scenario: Permission tuple is type-safe
- **WHEN** a developer creates a permission tuple
- **THEN** ReScript compiler validates resource and action are valid variants
- **AND** invalid variants cause compile-time errors
- **AND** tuple destructuring is supported: `let (resourceType, action) = permission`

### Requirement: authorize() Function

The system SHALL provide a centralized `authorize()` function for permission checking.

#### Scenario: Function signature defined
- **WHEN** the Auth_Permissions module is compiled
- **THEN** an `authorize` function exists with signature:
  - `user: option<user>` - Optional authenticated user
  - `~permission: permission` - Required permission tuple (labeled arg)
  - `~resource: option<resourceContext>=?` - Optional resource context for ownership checks
  - `()` - Unit param for labeled args
  - Returns: `authResult<user>` - Ok(user) or Error(authError)
- **AND** the function is annotated with `@genType`

#### Scenario: Unauthenticated user rejected
- **WHEN** authorize is called with `user = None`
- **THEN** the function returns `Error(InvalidCredentials)`
- **AND** no further authorization checks are performed

#### Scenario: Admin can perform user mutations
- **WHEN** authorize is called with permission `(#user, #create | #update | #delete)`
- **AND** user has role ADMIN
- **THEN** the function returns `Ok(user)`

#### Scenario: Non-admin cannot perform user mutations
- **WHEN** authorize is called with permission `(#user, #create | #update | #delete)`
- **AND** user has role USER (not ADMIN)
- **THEN** the function returns `Error(InsufficientPermissions)`

#### Scenario: Authenticated user can create posts
- **WHEN** authorize is called with permission `(#post, #create)`
- **AND** user is authenticated (any role)
- **THEN** the function returns `Ok(user)`

#### Scenario: Post update requires resource context
- **WHEN** authorize is called with permission `(#post, #update)`
- **AND** resource context is `None`
- **THEN** the function returns `Error(InsufficientPermissions)`

#### Scenario: Post owner can update own post
- **WHEN** authorize is called with permission `(#post, #update | #delete)`
- **AND** resource context is `Some({ownerId: "user-123"})`
- **AND** authenticated user's ID is "user-123"
- **THEN** the function returns `Ok(user)`

#### Scenario: Non-owner cannot update post
- **WHEN** authorize is called with permission `(#post, #update | #delete)`
- **AND** resource context is `Some({ownerId: "user-123"})`
- **AND** authenticated user's ID is "user-456" (different user)
- **AND** user is not ADMIN
- **THEN** the function returns `Error(InsufficientPermissions)`

#### Scenario: Admin can update any post
- **WHEN** authorize is called with permission `(#post, #update | #delete)`
- **AND** resource context is `Some({ownerId: "user-123"})`
- **AND** authenticated user is ADMIN with different ID
- **THEN** the function returns `Ok(user)`
- **AND** ownership check is bypassed for admin users

### Requirement: Resource Context for ABAC

The system SHALL support attribute-based access control through resource context.

#### Scenario: Resource context structure
- **WHEN** a resource context is created
- **THEN** it contains a `resourceType` field matching the permission's resource
- **AND** it contains an `ownerId` field (string) identifying the resource owner
- **AND** the structure is type-safe in both ReScript and TypeScript

#### Scenario: Ownership check uses canModify helper
- **WHEN** authorize performs an ownership check
- **THEN** it calls the existing `canModify(user, ownerId)` helper function
- **AND** canModify returns true if user is admin OR user.id equals ownerId
- **AND** the result determines authorization success

#### Scenario: Resource context is optional
- **WHEN** a permission doesn't require ownership checks
- **THEN** resource context can be omitted or passed as `None`
- **AND** authorization succeeds based on role alone

### Requirement: Error Handling

The system SHALL provide clear, secure error responses for authorization failures.

#### Scenario: InvalidCredentials for unauthenticated
- **WHEN** an unauthenticated user attempts any mutation
- **THEN** authorize returns `Error(InvalidCredentials)`
- **AND** the error maps to user-friendly message "Authentication required"

#### Scenario: InsufficientPermissions for unauthorized
- **WHEN** an authenticated user lacks required permissions
- **THEN** authorize returns `Error(InsufficientPermissions)`
- **AND** the error maps to "Access denied: Insufficient permissions"

#### Scenario: Error messages don't leak sensitive info
- **WHEN** authorization fails
- **THEN** error messages are generic and user-friendly
- **AND** messages do NOT include:
  - User IDs or resource IDs
  - Specific role requirements
  - Resource ownership details
  - Internal system information

### Requirement: TypeScript Interoperability

The system SHALL be callable from TypeScript GraphQL resolvers with full type safety.

#### Scenario: TypeScript exports available
- **WHEN** the `@cok/auth` package is imported in TypeScript
- **THEN** the following exports are available:
  - `authorize` function with correct signature
  - `ResourceContext` type
  - `Permission` type (tuple)
  - `authError` type
  - `authResult<T>` type

#### Scenario: TypeScript usage is type-safe
- **WHEN** a TypeScript developer calls authorize
- **THEN** TypeScript compiler validates permission tuple elements
- **AND** incorrect resource or action types cause compile errors
- **AND** resource context structure is validated

#### Scenario: Result type handling in TypeScript
- **WHEN** authorize is called from TypeScript
- **THEN** the return value has TAG field ("Ok" or "Error")
- **AND** Ok result includes _0 field with authenticated user
- **AND** Error result includes _0 field with authError value
- **AND** TypeScript types enforce proper handling

### Requirement: Extensibility

The system SHALL support adding new resources and actions without breaking changes.

#### Scenario: Adding new resource types
- **WHEN** a developer adds a new variant to `resourceType` (e.g., `#comment`)
- **THEN** existing authorization code continues to work
- **AND** ReScript compiler identifies new permission combinations to handle
- **AND** pattern matching ensures exhaustive handling

#### Scenario: Adding new actions
- **WHEN** a developer adds a new variant to `action` (e.g., `#publish`)
- **THEN** existing code continues to work
- **AND** new action can be used in permission tuples
- **AND** compiler ensures new cases are handled in authorize function

#### Scenario: Future ABAC attributes
- **WHEN** resourceContext is extended with new fields (e.g., `status`, `tags`)
- **THEN** existing code using only `ownerId` continues to work
- **AND** new authorization rules can access additional attributes
- **AND** TypeScript types reflect the extended structure
