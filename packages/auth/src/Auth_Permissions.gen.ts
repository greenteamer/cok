/* TypeScript file generated from Auth_Permissions.res by genType. */

/* eslint-disable */
/* tslint:disable */

import * as Auth_PermissionsJS from './Auth_Permissions.res.js';

import type {authResult as Auth_Types_authResult} from './Auth_Types.gen';

import type {permission as Auth_Types_permission} from './Auth_Types.gen';

import type {resourceContext as Auth_Types_resourceContext} from './Auth_Types.gen';

import type {role as Auth_Types_role} from './Auth_Types.gen';

import type {user as Auth_Types_user} from './Auth_Types.gen';

/** * Check if user has a specific role
 *
 * @param user - User to check
 * @param requiredRole - Role required
 * @returns True if user has the role */
export const hasRole: (user:Auth_Types_user, requiredRole:Auth_Types_role) => boolean = Auth_PermissionsJS.hasRole as any;

/** * Check if user is an admin
 *
 * @param user - User to check
 * @returns True if user is admin */
export const isAdmin: (user:Auth_Types_user) => boolean = Auth_PermissionsJS.isAdmin as any;

/** * Require admin role or return error
 *
 * @param user - Optional user from context
 * @returns Result containing user if admin, or error */
export const requireAdmin: (user:(undefined | Auth_Types_user)) => Auth_Types_authResult<Auth_Types_user> = Auth_PermissionsJS.requireAdmin as any;

/** * Require any authenticated user or return error
 *
 * @param user - Optional user from context
 * @returns Result containing user if authenticated, or error */
export const requireAuth: (user:(undefined | Auth_Types_user)) => Auth_Types_authResult<Auth_Types_user> = Auth_PermissionsJS.requireAuth as any;

/** * Check if user can modify a resource
 *
 * @param currentUser - Current authenticated user
 * @param resourceOwnerId - ID of resource owner
 * @returns True if user is admin or owns the resource */
export const canModify: (currentUser:Auth_Types_user, resourceOwnerId:string) => boolean = Auth_PermissionsJS.canModify as any;

/** * Centralized authorization function
 *
 * Checks if a user has permission to perform an action on a resource.
 * Supports role-based and attribute-based (ownership) access control.
 *
 * @param user - Optional authenticated user from context
 * @param permission - Permission tuple (resourceType, action)
 * @param resource - Optional resource context for ownership checks
 * @returns Result containing authenticated user if authorized, or error */
export const authorize: (user:(undefined | Auth_Types_user), permission:Auth_Types_permission, resource:(undefined | Auth_Types_resourceContext), param:void) => Auth_Types_authResult<Auth_Types_user> = Auth_PermissionsJS.authorize as any;

/** * Check if a permission requires resource context
 *
 * @param permission - Permission tuple to check
 * @returns True if resource context is required for this permission */
export const requiresResourceContext: (permission:Auth_Types_permission) => boolean = Auth_PermissionsJS.requiresResourceContext as any;
