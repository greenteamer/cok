/**
 * Core of Keen API - Main Entry Point
 *
 * Composes all Effect layers and runs the application with proper
 * dependency injection and resource management.
 */

import { Effect, Layer } from "effect";
import { DatabaseServiceLive } from "./services/Database.js";
import {
  MigrationServiceLive,
  MigrationService,
} from "./services/Migration.js";
import { ApiServerServiceLive, ApiServerService } from "./server.js";

// Configuration
const PORT = Number(process.env.PORT) || 4000;

/**
 * Main Application Layer
 *
 * Composes all application layers in dependency order:
 * 1. DatabaseService (no dependencies)
 * 2. MigrationService (depends on DatabaseService)
 * 3. ServerService (depends on DatabaseService)
 */
const DatabaseLayer = DatabaseServiceLive();
const MigrationLayer = MigrationServiceLive().pipe(
  Layer.provide(DatabaseLayer),
);
const ServerLayer = ApiServerServiceLive.pipe(Layer.provide(DatabaseLayer));
const MainLayer = Layer.mergeAll(DatabaseLayer, MigrationLayer, ServerLayer);

/**
 * Main Application Program
 *
 * 1. Run database migrations
 * 2. Start the server
 * 3. Handle graceful shutdown
 */
const program = Effect.gen(function* () {
  // Get services
  const migrationService = yield* MigrationService;
  const serverService = yield* ApiServerService;

  // Run migrations
  console.log("🔄 Initializing application...\n");
  yield* migrationService.runMigrations;

  // Start server
  const server = yield* serverService.start(PORT);

  // Register shutdown handlers
  const setupShutdownHandlers = Effect.sync(() => {
    const shutdownHandler = () => {
      console.log("\n🛑 Shutdown signal received");

      // Create a simple shutdown that just closes the server directly
      // without needing the full layer composition
      const shutdown = serverService.stop(server);

      Effect.runPromise(shutdown)
        .then(() => {
          console.log("✅ Application shut down successfully");
          process.exit(0);
        })
        .catch((error) => {
          console.error("❌ Shutdown error:", error);
          process.exit(1);
        });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error("⚠️  Forced shutdown after timeout");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", shutdownHandler);
    process.on("SIGINT", shutdownHandler);

    console.log("✅ Shutdown handlers registered\n");
  });

  yield* setupShutdownHandlers;

  // Keep the program running
  yield* Effect.never;
});

/**
 * Run the application
 */
const runApp = async () => {
  try {
    await Effect.runPromise(program.pipe(Effect.provide(MainLayer)));
  } catch (error) {
    console.error("\n❌ Application error:", error);
    process.exit(1);
  }
};

// Start the application
runApp();
