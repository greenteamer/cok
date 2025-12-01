/**
 * Core authentication types
 *
 * Defines the fundamental types used throughout the auth package.
 * All types are annotated with @genType for TypeScript interop.
 */

/**
 * User roles in the system
 */
@genType
type role =
  | @as("USER") User
  | @as("ADMIN") Admin

/**
 * Authenticated user data
 */
@genType
type user = {
  id: string,
  name: string,
  email: string,
  role: role,
}

/**
 * JWT token payload
 */
@genType
type tokenPayload = {
  userId: string,
  role: role,
  exp: int,
  iat: int,
}

/**
 * JWT configuration
 */
@genType
type tokenConfig = {
  secret: string,
  expiresIn: string, // "24h", "7d", etc.
}

/**
 * Authentication errors
 */
@genType
type authError =
  | @as("InvalidCredentials") InvalidCredentials
  | @as("TokenExpired") TokenExpired
  | @as("InvalidToken") InvalidToken
  | @as("InsufficientPermissions") InsufficientPermissions
  | @as("ConfigurationError") ConfigurationError(string)

/**
 * Authentication result type
 */
@genType
type authResult<'a> = result<'a, authError>

/**
 * Convert role string to role type
 */
@genType
let roleFromString = (str: string): option<role> => {
  switch str {
  | "USER" => Some(User)
  | "ADMIN" => Some(Admin)
  | _ => None
  }
}

/**
 * Convert role to string
 */
@genType
let roleToString = (role: role): string => {
  switch role {
  | User => "USER"
  | Admin => "ADMIN"
  }
}

/**
 * Permission system types
 */

/**
 * Actions that can be performed on resources
 */
type action = [#create | #update | #delete]

/**
 * Resource types in the system
 */
type resourceType = [#post | #user]

/**
 * Permission tuple (resource, action)
 */
type permission = (resourceType, action)

/**
 * Resource context for ABAC (ownership checks)
 */
@genType
type resourceContext = {
  resourceType: resourceType,
  ownerId: string,
}
