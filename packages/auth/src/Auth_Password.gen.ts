/* TypeScript file generated from Auth_Password.res by genType. */

/* eslint-disable */
/* tslint:disable */

import * as Auth_PasswordJS from './Auth_Password.res.js';

import type {authResult as Auth_Types_authResult} from './Auth_Types.gen';

/** * Hash a plain text password
 *
 * @param password - Plain text password to hash
 * @param saltRounds - Number of salt rounds (default: 10)
 * @returns Result containing hashed password or error */
export const hash: (password:string, saltRounds:(undefined | number)) => Promise<Auth_Types_authResult<string>> = Auth_PasswordJS.hash as any;

/** * Compare password with hash
 *
 * @param password - Plain text password
 * @param hash - Password hash from database
 * @returns Result containing boolean match result or error */
export const compare: (password:string, hash:string) => Promise<Auth_Types_authResult<boolean>> = Auth_PasswordJS.compare as any;

/** * Verify password or return error
 *
 * @param password - Plain text password
 * @param hash - Password hash from database
 * @returns Ok(()) if password matches, InvalidCredentials error if not */
export const verify: (password:string, hash:string) => Promise<Auth_Types_authResult<void>> = Auth_PasswordJS.verify as any;
