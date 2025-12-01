/**
 * GraphQL Server
 *
 * Creates Express + GraphQL Yoga server using Effect-TS for dependency injection.
 */

import express, { type Express } from "express";
import type { Server } from "http";
import { createYoga } from "graphql-yoga";
import { Context, Effect, Layer } from "effect";
import { schema } from "./schema/index.js";
import { DatabaseService } from "./services/Database.js";
import type { GraphQLContext } from "./schema/context.js";

/**
 * Server Service Interface
 */
export class ApiServerService extends Context.Tag("ApiServerService")<
  ApiServerService,
  {
    readonly app: Express;
    readonly start: (port: number) => Effect.Effect<Server, ServerError>;
    readonly stop: (server: Server) => Effect.Effect<void, ServerError>;
  }
>() {}

/**
 * Live Server Service Implementation
 *
 * Creates an Express app with GraphQL Yoga endpoint.
 * Depends on DatabaseService for GraphQL context.
 */
export const ApiServerServiceLive: Layer.Layer<
  ApiServerService,
  never,
  DatabaseService
> = Layer.effect(
  ApiServerService,
  Effect.gen(function* () {
    const database = yield* DatabaseService;

    // Create Express app
    const app: Express = express();

    // Create GraphQL Yoga instance with context
    const yoga = createYoga<GraphQLContext>({
      schema,
      context: async ({ request }) => {
        const authHeader = request.headers.get("authorization");
        console.log("authHeader: ", authHeader);
        const { authenticateUser } = await import("./middleware/auth.js");
        const user = await authenticateUser(authHeader);
        console.log("Authenticated user: ", user);

        return {
          database,
          user,
          request: {
            ip: request.headers.get("x-forwarded-for") || undefined,
            userAgent: request.headers.get("user-agent") || undefined,
          },
        };
      },
      // Enable GraphQL playground in development mode
      graphiql: process.env.NODE_ENV !== "production",
      // Logging options
      logging: {
        debug: (...args) => console.debug("[GraphQL Debug]", ...args),
        info: (...args) => console.info("[GraphQL Info]", ...args),
        warn: (...args) => console.warn("[GraphQL Warning]", ...args),
        error: (...args) => console.error("[GraphQL Error]", ...args),
      },
    });

    // Mount GraphQL Yoga at /graphql
    // GraphQL Yoga implements RequestListener and can be used as Express middleware
    app.use("/graphql", yoga as any);

    // Error handling middleware
    app.use(
      (
        err: Error,
        _req: express.Request,
        res: express.Response,
        _next: express.NextFunction,
      ) => {
        console.error("Server error:", err);
        res.status(500).json({ error: "Internal server error" });
      },
    );

    // Start server
    const start = (port: number): Effect.Effect<Server, ServerError> =>
      Effect.async<Server, ServerError>((resume) => {
        const server = app.listen(port, () => {
          console.log("");
          console.log("🚀 GraphQL API Server started");
          console.log(`📍 GraphQL endpoint: http://localhost:${port}/graphql`);
          console.log(
            `🎮 GraphQL playground: ${
              process.env.NODE_ENV !== "production" ? "enabled" : "disabled"
            }`,
          );
          console.log("");
          resume(Effect.succeed(server));
        });

        server.on("error", (error) => {
          resume(
            Effect.fail(
              new ServerError("Failed to start server", { cause: error }),
            ),
          );
        });
      });

    // Stop server
    const stop = (server: Server): Effect.Effect<void, ServerError> =>
      Effect.async<void, ServerError>((resume) => {
        console.log("\n⏳ Shutting down server...");
        server.close((err) => {
          if (err) {
            resume(
              Effect.fail(
                new ServerError("Failed to stop server", { cause: err }),
              ),
            );
          } else {
            console.log("✅ HTTP server closed");
            resume(Effect.succeed(undefined));
          }
        });
      });

    return ApiServerService.of({
      app,
      start,
      stop,
    });
  }),
);

/**
 * Server Error
 */
export class ServerError extends Error {
  readonly _tag = "ServerError";

  constructor(
    message: string,
    readonly options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "ServerError";
  }
}
