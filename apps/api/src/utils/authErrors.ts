/**
 * Authorization error formatting utilities
 *
 * Provides user-friendly error messages for authorization failures
 * without leaking sensitive information.
 */

import * as Auth from "@cok/auth";

/**
 * Format an auth error into a user-friendly message
 *
 * @param error - Auth error from authorization check
 * @returns User-friendly error message
 */
export function formatAuthError(error: Auth.authError): string {
  switch (error) {
    case "InvalidCredentials":
      return "Authentication required";
    case "InsufficientPermissions":
      return "Access denied: Insufficient permissions";
    case "TokenExpired":
      return "Session expired. Please log in again";
    case "InvalidToken":
      return "Invalid authentication token";
    default:
      return "Access denied";
  }
}
