/* TypeScript file generated from Auth_Config.res by genType. */

/* eslint-disable */
/* tslint:disable */

import * as Auth_ConfigJS from './Auth_Config.res.js';

import type {authResult as Auth_Types_authResult} from './Auth_Types.gen';

import type {tokenConfig as Auth_Types_tokenConfig} from './Auth_Types.gen';

/** * Load JWT configuration from environment variables
 *
 * Expects:
 * - JWT_SECRET (required)
 * - JWT_EXPIRES_IN (optional, defaults to "24h")
 *
 * @returns Result containing token config or configuration error */
export const loadTokenConfig: () => Auth_Types_authResult<Auth_Types_tokenConfig> = Auth_ConfigJS.loadTokenConfig as any;
