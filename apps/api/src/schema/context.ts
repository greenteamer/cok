/**
 * GraphQL Context
 *
 * Defines the context type for GraphQL resolvers.
 * Context includes database service for data access.
 */

import type { Effect } from 'effect';
import type { DatabaseError } from '../services/Database.js';
import type * as Auth from '@cok/auth';

// Define the database service interface that matches what's provided in server.ts
export interface DatabaseServiceInstance {
  readonly query: <T = unknown>(
    sql: string,
    params?: unknown[]
  ) => Effect.Effect<T[], DatabaseError>;
  readonly execute: (
    sql: string,
    params?: unknown[]
  ) => Effect.Effect<{ changes: number; lastInsertRowid: number | bigint }, DatabaseError>;
}

/**
 * GraphQL Context Interface
 *
 * This context is passed to all GraphQL resolvers and provides
 * access to application services through dependency injection.
 */
export interface GraphQLContext {
  /**
   * Database service for data access
   */
  readonly database: DatabaseServiceInstance;

  /**
   * Authenticated user (null if not authenticated)
   */
  readonly user: Auth.user | null;

  /**
   * Request metadata
   */
  readonly request?: {
    readonly ip?: string;
    readonly userAgent?: string;
  };
}
