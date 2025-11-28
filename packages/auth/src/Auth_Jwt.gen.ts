/* TypeScript file generated from Auth_Jwt.res by genType. */

/* eslint-disable */
/* tslint:disable */

import * as Auth_JwtJS from './Auth_Jwt.res.js';

import type {authResult as Auth_Types_authResult} from './Auth_Types.gen';

import type {tokenConfig as Auth_Types_tokenConfig} from './Auth_Types.gen';

import type {tokenPayload as Auth_Types_tokenPayload} from './Auth_Types.gen';

import type {user as Auth_Types_user} from './Auth_Types.gen';

/** * Sign a JWT token for a user
 *
 * @param user - User to create token for
 * @param config - Token configuration (secret, expiry)
 * @returns Result containing JWT string or error */
export const sign: (user:Auth_Types_user, config:Auth_Types_tokenConfig) => Promise<Auth_Types_authResult<string>> = Auth_JwtJS.sign as any;

/** * Verify and decode a JWT token
 *
 * @param token - JWT token string
 * @param secret - Secret key for verification
 * @returns Result containing token payload or error */
export const verify: (token:string, secret:string) => Promise<Auth_Types_authResult<Auth_Types_tokenPayload>> = Auth_JwtJS.verify as any;

/** * Convenience: Validate token and return user
 *
 * @param token - JWT token string
 * @param secret - Secret key for verification
 * @returns Result containing user or error */
export const validateAndGetUser: (token:string, secret:string) => Promise<Auth_Types_authResult<Auth_Types_user>> = Auth_JwtJS.validateAndGetUser as any;
