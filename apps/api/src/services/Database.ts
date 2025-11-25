/**
 * Database Service
 *
 * Provides a database abstraction using Effect-TS for dependency injection.
 * This replaces the singleton pattern with a proper service layer.
 */

import { Context, Effect, Layer } from 'effect';
import Database from 'better-sqlite3';
import type { Database as DatabaseType, Statement } from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

/**
 * Database Service Interface
 *
 * Provides type-safe database operations through Effect.
 */
export class DatabaseService extends Context.Tag('DatabaseService')<
  DatabaseService,
  {
    /**
     * Execute a SQL query that returns rows
     */
    readonly query: <T = unknown>(
      sql: string,
      params?: unknown[]
    ) => Effect.Effect<T[], DatabaseError>;

    /**
     * Execute a SQL statement (INSERT, UPDATE, DELETE, etc.)
     * Returns the number of rows affected
     */
    readonly execute: (
      sql: string,
      params?: unknown[]
    ) => Effect.Effect<{ changes: number; lastInsertRowid: number | bigint }, DatabaseError>;

    /**
     * Execute a raw SQL script (multiple statements)
     */
    readonly exec: (sql: string) => Effect.Effect<void, DatabaseError>;

    /**
     * Run a transaction
     * All operations within the effect are executed in a single transaction
     */
    readonly transaction: <A, E>(
      effect: Effect.Effect<A, E>
    ) => Effect.Effect<A, E | DatabaseError>;

    /**
     * Get a prepared statement for efficient repeated queries
     */
    readonly prepare: <T = unknown>(
      sql: string
    ) => Effect.Effect<PreparedStatement<T>, DatabaseError>;

    /**
     * Get the raw database instance (use sparingly - prefer service methods)
     */
    readonly getRaw: () => Effect.Effect<DatabaseType>;
  }
>() {}

/**
 * Prepared Statement Interface
 */
export interface PreparedStatement<T = unknown> {
  readonly get: (params?: unknown[]) => Effect.Effect<T | undefined, DatabaseError>;
  readonly all: (params?: unknown[]) => Effect.Effect<T[], DatabaseError>;
  readonly run: (
    params?: unknown[]
  ) => Effect.Effect<{ changes: number; lastInsertRowid: number | bigint }, DatabaseError>;
}

/**
 * Database Configuration
 */
export interface DatabaseConfig {
  readonly path: string;
  readonly enableWAL?: boolean;
  readonly cacheSize?: number; // in KB (negative value)
  readonly synchronous?: 'OFF' | 'NORMAL' | 'FULL' | 'EXTRA';
  readonly tempStore?: 'DEFAULT' | 'FILE' | 'MEMORY';
}

/**
 * Default Database Configuration
 */
export const defaultDatabaseConfig: DatabaseConfig = {
  path: join(dirname(fileURLToPath(import.meta.url)), '../../data/database.db'),
  enableWAL: true,
  cacheSize: -64000, // 64MB cache
  synchronous: 'NORMAL',
  tempStore: 'MEMORY',
};

/**
 * Live Database Service Implementation
 *
 * Creates a SQLite database connection with proper lifecycle management.
 * The connection is automatically closed when the layer is finalized.
 */
export const DatabaseServiceLive = (config: DatabaseConfig = defaultDatabaseConfig): Layer.Layer<DatabaseService, DatabaseError> =>
  Layer.scoped(
    DatabaseService,
    Effect.gen(function* () {
      // Open database connection
      const db: DatabaseType = yield* Effect.try({
        try: () => new Database(config.path),
        catch: (error) => new DatabaseError('Failed to open database', { cause: error }),
      });

      console.log(`✓ SQLite database initialized at: ${config.path}`);

      // Configure database
      yield* Effect.try({
        try: () => {
          if (config.enableWAL) {
            db.pragma('journal_mode = WAL');
          }
          if (config.synchronous) {
            db.pragma(`synchronous = ${config.synchronous}`);
          }
          if (config.cacheSize) {
            db.pragma(`cache_size = ${config.cacheSize}`);
          }
          if (config.tempStore) {
            db.pragma(`temp_store = ${config.tempStore}`);
          }

          console.log(`✓ Journal mode: ${db.pragma('journal_mode', { simple: true })}`);
          console.log(`✓ Foreign keys: ${db.pragma('foreign_keys', { simple: true })}`);
        },
        catch: (error) => new DatabaseError('Failed to configure database', { cause: error }),
      });

      // Register cleanup on layer finalization
      yield* Effect.addFinalizer(() =>
        Effect.sync(() => {
          db.close();
          console.log('✓ Database connection closed');
        })
      );

      // Implement service methods
      const query = <T = unknown>(sql: string, params?: unknown[]): Effect.Effect<T[], DatabaseError> =>
        Effect.try({
          try: () => {
            const stmt = db.prepare(sql);
            return params ? stmt.all(...params) as T[] : stmt.all() as T[];
          },
          catch: (error) => {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return new DatabaseError(`Query failed: ${errorMessage}`, { cause: error });
          },
        });

      const execute = (
        sql: string,
        params?: unknown[]
      ): Effect.Effect<{ changes: number; lastInsertRowid: number | bigint }, DatabaseError> =>
        Effect.try({
          try: () => {
            const stmt = db.prepare(sql);
            const result = params ? stmt.run(...params) : stmt.run();
            return {
              changes: result.changes,
              lastInsertRowid: result.lastInsertRowid,
            };
          },
          catch: (error) => {
            const errorMessage = error instanceof Error ? error.message : String(error);
            return new DatabaseError(`Execute failed: ${errorMessage}`, { cause: error });
          },
        });

      const exec = (sql: string): Effect.Effect<void, DatabaseError> =>
        Effect.try({
          try: () => {
            db.exec(sql);
          },
          catch: (error) => new DatabaseError(`Exec failed`, { cause: error }),
        });

      const transaction = <A, E>(
        effect: Effect.Effect<A, E>
      ): Effect.Effect<A, E | DatabaseError> =>
        Effect.gen(function* () {
          // Begin transaction
          yield* Effect.try({
            try: () => db.exec('BEGIN'),
            catch: (error) => new DatabaseError('Failed to begin transaction', { cause: error }),
          });

          // Execute the effect and handle rollback on failure
          const result = yield* effect.pipe(
            Effect.catchAll((error) =>
              Effect.gen(function* () {
                // Rollback on error
                yield* Effect.try({
                  try: () => db.exec('ROLLBACK'),
                  catch: (rollbackError) =>
                    new DatabaseError('Failed to rollback transaction', { cause: rollbackError }),
                });
                // Re-throw the original error
                return yield* Effect.fail(error);
              })
            )
          );

          // Commit transaction
          yield* Effect.try({
            try: () => db.exec('COMMIT'),
            catch: (error) => new DatabaseError('Failed to commit transaction', { cause: error }),
          });

          return result;
        });

      const prepare = <T = unknown>(sql: string): Effect.Effect<PreparedStatement<T>, DatabaseError> =>
        Effect.try({
          try: () => {
            const stmt: Statement = db.prepare(sql);

            return {
              get: (params?: unknown[]): Effect.Effect<T | undefined, DatabaseError> =>
                Effect.try({
                  try: () => (params ? stmt.get(...params) : stmt.get()) as T | undefined,
                  catch: (error) => new DatabaseError(`Prepared get failed: ${sql}`, { cause: error }),
                }),
              all: (params?: unknown[]): Effect.Effect<T[], DatabaseError> =>
                Effect.try({
                  try: () => (params ? stmt.all(...params) : stmt.all()) as T[],
                  catch: (error) => new DatabaseError(`Prepared all failed: ${sql}`, { cause: error }),
                }),
              run: (params?: unknown[]): Effect.Effect<{ changes: number; lastInsertRowid: number | bigint }, DatabaseError> =>
                Effect.try({
                  try: () => {
                    const result = params ? stmt.run(...params) : stmt.run();
                    return {
                      changes: result.changes,
                      lastInsertRowid: result.lastInsertRowid,
                    };
                  },
                  catch: (error) => new DatabaseError(`Prepared run failed: ${sql}`, { cause: error }),
                }),
            };
          },
          catch: (error) => new DatabaseError(`Failed to prepare statement: ${sql}`, { cause: error }),
        });

      const getRaw = (): Effect.Effect<DatabaseType> => Effect.succeed(db);

      return DatabaseService.of({
        query,
        execute,
        exec,
        transaction,
        prepare,
        getRaw,
      });
    })
  );

/**
 * Database Error
 */
export class DatabaseError extends Error {
  readonly _tag = 'DatabaseError';

  constructor(
    message: string,
    readonly options?: { cause?: unknown }
  ) {
    super(message, options);
    this.name = 'DatabaseError';
  }
}
