/**
 * Authentication middleware
 *
 * Handles JWT token extraction and validation for GraphQL context
 */

import * as Auth from "@cok/auth";

/**
 * Extract Bearer token from Authorization header
 *
 * @param authHeader - Authorization header value
 * @returns Token string or null
 */
export function extractToken(authHeader: string | null): string | null {
  if (!authHeader) return null;

  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return null;
  }

  return parts[1];
}

/**
 * Authenticate user from Authorization header
 *
 * @param authHeader - Authorization header value
 * @returns Authenticated user or null
 */
export async function authenticateUser(
  authHeader: string | null,
): Promise<Auth.user | null> {
  const token = extractToken(authHeader);
  console.log("Extracted token:", token);
  if (!token) return null;

  const configResult = Auth.Config.loadTokenConfig();
  console.log("JWT config result:", configResult);
  if (configResult.TAG === "Error") {
    console.error("JWT config error:", configResult._0);
    return null;
  }

  const userResult = await Auth.Jwt.validateAndGetUser(
    token,
    configResult._0.secret,
  );

  console.log("User validation result:", userResult);

  if (userResult.TAG === "Error") {
    console.warn("Token validation failed:", userResult._0);
    return null;
  }

  return userResult._0;
}
