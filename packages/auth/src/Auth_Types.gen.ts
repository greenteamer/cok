/* TypeScript file generated from Auth_Types.res by genType. */

/* eslint-disable */
/* tslint:disable */

import * as Auth_TypesJS from './Auth_Types.res.js';

/** * Core authentication types
 *
 * Defines the fundamental types used throughout the auth package.
 * All types are annotated with @genType for TypeScript interop. */
export type role = "USER" | "ADMIN";

/** * Authenticated user data */
export type user = {
  readonly id: string; 
  readonly name: string; 
  readonly email: string; 
  readonly role: role
};

/** * JWT token payload */
export type tokenPayload = {
  readonly userId: string; 
  readonly role: role; 
  readonly exp: number; 
  readonly iat: number
};

/** * JWT configuration */
export type tokenConfig = { readonly secret: string; readonly expiresIn: string };

/** * Authentication errors */
export type authError = 
    "InvalidCredentials"
  | "TokenExpired"
  | "InvalidToken"
  | "InsufficientPermissions"
  | { TAG: "ConfigurationError"; _0: string };

/** * Authentication result type */
export type authResult<a> = 
    { TAG: "Ok"; _0: a }
  | { TAG: "Error"; _0: authError };

/** * Resource types in the system */
export type resourceType = "post" | "user";

/** * Resource context for ABAC (ownership checks) */
export type resourceContext = { readonly resourceType: resourceType; readonly ownerId: string };

/** * Convert role string to role type */
export const roleFromString: (str:string) => (undefined | role) = Auth_TypesJS.roleFromString as any;

/** * Convert role to string */
export const roleToString: (role:role) => string = Auth_TypesJS.roleToString as any;
