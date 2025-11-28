/**
 * Permission and role checking utilities
 *
 * Provides helpers for checking user roles and permissions
 */

open Auth_Types

/**
 * Check if user has a specific role
 *
 * @param user - User to check
 * @param requiredRole - Role required
 * @returns True if user has the role
 */
@genType
let hasRole = (user: user, requiredRole: role): bool => {
  user.role === requiredRole
}

/**
 * Check if user is an admin
 *
 * @param user - User to check
 * @returns True if user is admin
 */
@genType
let isAdmin = (user: user): bool => {
  user.role === Admin
}

/**
 * Require admin role or return error
 *
 * @param user - Optional user from context
 * @returns Result containing user if admin, or error
 */
@genType
let requireAdmin = (user: option<user>): authResult<user> => {
  switch user {
  | None => Error(InvalidCredentials)
  | Some(u) =>
    if isAdmin(u) {
      Ok(u)
    } else {
      Error(InsufficientPermissions)
    }
  }
}

/**
 * Require any authenticated user or return error
 *
 * @param user - Optional user from context
 * @returns Result containing user if authenticated, or error
 */
@genType
let requireAuth = (user: option<user>): authResult<user> => {
  switch user {
  | None => Error(InvalidCredentials)
  | Some(u) => Ok(u)
  }
}

/**
 * Check if user can modify a resource
 *
 * @param currentUser - Current authenticated user
 * @param resourceOwnerId - ID of resource owner
 * @returns True if user is admin or owns the resource
 */
@genType
let canModify = (currentUser: user, resourceOwnerId: string): bool => {
  isAdmin(currentUser) || currentUser.id === resourceOwnerId
}
