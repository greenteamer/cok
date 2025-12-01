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

/**
 * Centralized authorization function
 *
 * Checks if a user has permission to perform an action on a resource.
 * Supports role-based and attribute-based (ownership) access control.
 *
 * @param user - Optional authenticated user from context
 * @param permission - Permission tuple (resourceType, action)
 * @param resource - Optional resource context for ownership checks
 * @returns Result containing authenticated user if authorized, or error
 */
@genType
let authorize = (
  user: option<user>,
  ~permission: permission,
  ~resource: option<resourceContext>=?,
  (),
): authResult<user> => {
  let (resourceType, action) = permission

  // Require authentication for all mutations
  let authenticatedUser = switch user {
  | None => Error(InvalidCredentials)
  | Some(u) => Ok(u)
  }

  switch authenticatedUser {
  | Error(_) as err => err
  | Ok(u) =>
    // Authorization rules
    switch (resourceType, action, resource) {
    // User mutations: Admin only
    | (#user, #create | #update | #delete, _) =>
      if isAdmin(u) {
        Ok(u)
      } else {
        Error(InsufficientPermissions)
      }

    // Post create: Any authenticated user
    | (#post, #create, _) => Ok(u)

    // Post update/delete: Author or Admin
    | (#post, #update | #delete, Some({ownerId})) =>
      if canModify(u, ownerId) {
        Ok(u)
      } else {
        Error(InsufficientPermissions)
      }

    // Post update/delete without resource context = error
    | (#post, #update | #delete, None) => Error(InsufficientPermissions)
    }
  }
}

/**
 * Check if a permission requires resource context
 *
 * @param permission - Permission tuple to check
 * @returns True if resource context is required for this permission
 */
@genType
let requiresResourceContext = (permission: permission): bool => {
  let (resourceType, action) = permission
  switch (resourceType, action) {
  | (#post, #update | #delete) => true
  | _ => false
  }
}
