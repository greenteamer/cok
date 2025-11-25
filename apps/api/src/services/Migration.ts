/**
 * Migration Service
 *
 * Manages database migrations using Effect-TS.
 * Automatically tracks and applies SQL migration files in order.
 */

import { Context, Effect, Layer } from 'effect';
import { DatabaseService, DatabaseError } from './Database.js';
import { readdirSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

/**
 * Migration Status
 */
export interface MigrationStatus {
  readonly id: string;
  readonly appliedAt: string | null;
  readonly status: 'pending' | 'applied';
}

/**
 * Migration Result
 */
export interface MigrationResult {
  readonly id: string;
  readonly success: boolean;
  readonly error?: string;
}

/**
 * Migration Service Interface
 */
export class MigrationService extends Context.Tag('MigrationService')<
  MigrationService,
  {
    /**
     * Run all pending migrations
     */
    readonly runMigrations: Effect.Effect<MigrationResult[], MigrationError | DatabaseError>;

    /**
     * Get the status of all migrations (pending and applied)
     */
    readonly getMigrationStatus: Effect.Effect<MigrationStatus[], MigrationError | DatabaseError>;

    /**
     * Create the migrations tracking table if it doesn't exist
     */
    readonly initializeMigrationsTable: Effect.Effect<void, DatabaseError>;
  }
>() {}

/**
 * Migration Configuration
 */
export interface MigrationConfig {
  readonly migrationsDir: string;
  readonly tableName?: string;
  readonly backupBeforeMigration?: boolean;
}

/**
 * Default Migration Configuration
 */
const defaultMigrationConfig: MigrationConfig = {
  migrationsDir: join(
    dirname(fileURLToPath(import.meta.url)),
    '../db/migrations'
  ),
  tableName: 'schema_migrations',
  backupBeforeMigration: false,
};

/**
 * Live Migration Service Implementation
 *
 * Depends on DatabaseService to execute migrations.
 */
export const MigrationServiceLive = (
  config: MigrationConfig = defaultMigrationConfig
): Layer.Layer<MigrationService, never, DatabaseService> =>
  Layer.effect(
    MigrationService,
    Effect.gen(function* () {
      const db = yield* DatabaseService;
      const tableName = config.tableName || 'schema_migrations';

      // Initialize migrations tracking table
      const initializeMigrationsTable = db.exec(`
        CREATE TABLE IF NOT EXISTS ${tableName} (
          id TEXT PRIMARY KEY,
          applied_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
      `);

      // Get list of all migration files
      const getMigrationFiles = (): Effect.Effect<string[], MigrationError> =>
        Effect.try({
          try: () => {
            const files = readdirSync(config.migrationsDir)
              .filter((f) => f.endsWith('.sql'))
              .sort(); // Ensures numeric order (001_, 002_, etc.)
            return files;
          },
          catch: (error) =>
            new MigrationError('Failed to read migration files', {
              cause: error,
            }),
        });

      // Read a migration file
      const readMigrationFile = (filename: string): Effect.Effect<string, MigrationError> =>
        Effect.try({
          try: () => {
            const filePath = join(config.migrationsDir, filename);
            return readFileSync(filePath, 'utf-8');
          },
          catch: (error) =>
            new MigrationError(`Failed to read migration file: ${filename}`, {
              cause: error,
            }),
        });

      // Check if a migration has been applied
      const isApplied = (migrationId: string): Effect.Effect<boolean, DatabaseError> =>
        Effect.gen(function* () {
          const stmt = yield* db.prepare<{ count: number }>(
            `SELECT COUNT(*) as count FROM ${tableName} WHERE id = ?`
          );
          const result = yield* stmt.get([migrationId]);
          return result ? result.count > 0 : false;
        });

      // Record a migration as applied
      const recordMigration = (migrationId: string): Effect.Effect<void, DatabaseError> =>
        Effect.gen(function* () {
          yield* db.execute(
            `INSERT INTO ${tableName} (id) VALUES (?)`,
            [migrationId]
          );
        });

      // Apply a single migration
      const applyMigration = (
        migrationId: string,
        sql: string
      ): Effect.Effect<MigrationResult, DatabaseError> =>
        Effect.gen(function* () {
          console.log(`→ Applying migration: ${migrationId}`);

          try {
            // Run migration in a transaction
            yield* db.transaction(
              Effect.gen(function* () {
                yield* db.exec(sql);
                yield* recordMigration(migrationId);
              })
            );

            console.log(`✓ Migration ${migrationId} applied successfully`);
            return {
              id: migrationId,
              success: true,
            };
          } catch (error) {
            console.error(`✗ Migration ${migrationId} failed:`, error);
            return {
              id: migrationId,
              success: false,
              error: error instanceof Error ? error.message : String(error),
            };
          }
        });

      // Run all pending migrations
      const runMigrations = Effect.gen(function* () {
        console.log('\n🔄 Running database migrations...\n');

        // Initialize migrations table
        yield* initializeMigrationsTable;

        // Get all migration files
        const files = yield* getMigrationFiles();

        if (files.length === 0) {
          console.log('ℹ️  No migration files found');
          return [];
        }

        const results: MigrationResult[] = [];

        // Process each migration file
        for (const file of files) {
          const migrationId = file.replace('.sql', '');

          // Check if already applied
          const applied = yield* isApplied(migrationId);

          if (applied) {
            console.log(`⊙ Migration ${migrationId} already applied (skipping)`);
            continue;
          }

          // Read and apply migration
          const sql = yield* readMigrationFile(file);
          const result = yield* applyMigration(migrationId, sql);
          results.push(result);

          // Stop on first failure
          if (!result.success) {
            console.error('\n✗ Migration failed. Stopping.');
            break;
          }
        }

        if (results.length === 0) {
          console.log('✓ All migrations up to date\n');
        } else {
          console.log(`\n✓ Applied ${results.length} migration(s)\n`);
        }

        return results;
      });

      // Get migration status
      const getMigrationStatus = Effect.gen(function* () {
        // Get all migration files
        const files = yield* getMigrationFiles();

        // Get applied migrations from database
        const applied = yield* db.query<{ id: string; applied_at: string }>(
          `SELECT id, applied_at FROM ${tableName} ORDER BY applied_at`
        );

        const appliedMap = new Map(applied.map((m) => [m.id, m.applied_at]));

        // Build status for each migration
        const status: MigrationStatus[] = files.map((file) => {
          const id = file.replace('.sql', '');
          const appliedAt = appliedMap.get(id);

          return {
            id,
            appliedAt: appliedAt || null,
            status: appliedAt ? 'applied' : 'pending',
          };
        });

        return status;
      });

      return MigrationService.of({
        runMigrations,
        getMigrationStatus,
        initializeMigrationsTable,
      });
    })
  );

/**
 * Migration Error
 */
export class MigrationError extends Error {
  readonly _tag = 'MigrationError';

  constructor(
    message: string,
    readonly options?: { cause?: unknown }
  ) {
    super(message, options);
    this.name = 'MigrationError';
  }
}
