/**
 * GraphQL Context
 *
 * Defines the context type for GraphQL resolvers.
 * Context includes database service for data access.
 */

import type { DatabaseService } from '../services/Database.js';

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
  readonly database: DatabaseService;

  /**
   * Request metadata (can be extended with user auth, etc.)
   */
  readonly request?: {
    readonly ip?: string;
    readonly userAgent?: string;
  };
}
