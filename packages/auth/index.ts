/**
 * TypeScript barrel export for @cok/auth
 *
 * Provides a clean API for TypeScript consumers by re-exporting
 * all genType-generated types and functions
 */

// Export all types
export * from "./src/Auth_Types.gen";

// Export namespaced modules
export * as Jwt from "./src/Auth_Jwt.gen";
export * as Password from "./src/Auth_Password.gen.js";
export * as Permissions from "./src/Auth_Permissions.gen.js";
export * as Config from "./src/Auth_Config.gen.js";

// Export types explicitly for better IDE support
export type {
  role,
  user,
  tokenPayload,
  tokenConfig,
  authError,
  authResult,
  resourceContext,
} from "./src/Auth_Types.gen";

/**
 * Helper function to unwrap authResult
 *
 * @param result - Auth result to unwrap
 * @returns The success value
 * @throws Error if result is an error
 */
export function unwrapResult<T>(result: any): T {
  if (result.TAG === "Ok") {
    return result._0;
  }
  throw new Error(`Auth error: ${JSON.stringify(result._0)}`);
}
