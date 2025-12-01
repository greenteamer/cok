import { builder } from "../builder.js";
import { Effect } from "effect";
import bcrypt from "bcrypt";
import * as Auth from "@cok/auth";
import { formatAuthError } from "../../utils/authErrors.js";

// User database row interface
interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  created_at: string;
  updated_at: string;
}

// User GraphQL type
export const User = builder.objectRef<UserRow>("User").implement({
  description: "A user in the system",
  fields: (t) => ({
    id: t.exposeID("id"),
    username: t.exposeString("name", {
      description: "Username (maps to name in database)",
    }),
    email: t.exposeString("email"),
    role: t.exposeString("role", {
      description: "User role (ADMIN, USER)",
    }),
    createdAt: t.exposeString("created_at"),
    updatedAt: t.exposeString("updated_at"),
  }),
});

// Login payload type
export const LoginPayload = builder
  .objectRef<{
    token: string;
    user: UserRow;
  }>("LoginPayload")
  .implement({
    fields: (t) => ({
      token: t.exposeString("token", {
        description: "JWT authentication token",
      }),
      user: t.field({
        type: User,
        resolve: (parent) => parent.user,
        description: "Authenticated user",
      }),
    }),
  });

// Input types
export const CreateUserInput = builder.inputType("CreateUserInput", {
  fields: (t) => ({
    username: t.string({ required: true }),
    email: t.string({ required: true }),
    password: t.string({ required: true }),
    role: t.string({ required: true }),
  }),
});

export const UpdateUserInput = builder.inputType("UpdateUserInput", {
  fields: (t) => ({
    username: t.string({ required: false }),
    email: t.string({ required: false }),
    password: t.string({ required: false }),
    role: t.string({ required: false }),
  }),
});

// Delete payload type
export const DeletePayload = builder
  .objectRef<{
    id: string;
    success: boolean;
  }>("DeletePayload")
  .implement({
    fields: (t) => ({
      id: t.exposeID("id"),
      success: t.exposeBoolean("success"),
    }),
  });

// User queries
builder.queryFields((t) => ({
  users: t.field({
    type: [User],
    description: "Get a list of users",
    args: {
      limit: t.arg.int({ required: true }),
      offset: t.arg.int({ required: true }),
      sort: t.arg.string({ required: false }),
    },
    resolve: async (_parent, args, ctx) => {
      // Parse sort parameter (e.g., "name_ASC" or "email_DESC")
      let orderBy = "created_at DESC";
      if (args.sort) {
        const [field, order] = args.sort.split("_");
        const validFields = [
          "id",
          "name",
          "email",
          "role",
          "created_at",
          "updated_at",
        ];
        const validOrders = ["ASC", "DESC"];

        if (
          validFields.includes(field) &&
          validOrders.includes(order?.toUpperCase())
        ) {
          orderBy = `${field} ${order.toUpperCase()}`;
        }
      }

      const query = `
        SELECT id, name, email, password_hash, role, created_at, updated_at
        FROM users
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
      `;

      const users = await Effect.runPromise(
        ctx.database.query<UserRow>(query, [args.limit, args.offset]),
      );

      console.log("users: ", users);

      return users;
    },
  }),

  usersCount: t.field({
    type: "Int",
    description: "Get total count of users",
    resolve: async (_parent, _args, ctx) => {
      const result = await Effect.runPromise(
        ctx.database.query<{ count: number }>(
          "SELECT COUNT(*) as count FROM users",
        ),
      );

      return result[0]?.count || 0;
    },
  }),

  user: t.field({
    type: User,
    description: "Get a single user by ID",
    nullable: true,
    args: {
      id: t.arg.id({ required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      const users = await Effect.runPromise(
        ctx.database.query<UserRow>(
          "SELECT id, name, email, password_hash, role, created_at, updated_at FROM users WHERE id = ?",
          [args.id],
        ),
      );

      if (users.length === 0) {
        return null;
      }

      return users[0];
    },
  }),
}));

// User mutations
builder.mutationFields((t) => ({
  loginAdmin: t.field({
    type: LoginPayload,
    description: "Login as admin user",
    args: {
      username: t.arg.string({ required: true }),
      password: t.arg.string({ required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      // Find user by username (name in database)
      const users = await Effect.runPromise(
        ctx.database.query<UserRow>(
          "SELECT id, name, email, password_hash, role, created_at, updated_at FROM users WHERE name = ?",
          [args.username],
        ),
      );

      if (users.length === 0) {
        throw new Error("Invalid credentials");
      }

      const user = users[0];

      // Verify password using shared auth package
      const passwordResult = await Auth.Password.verify(
        args.password,
        user.password_hash,
      );
      if (passwordResult.TAG === "Error") {
        throw new Error("Invalid credentials");
      }

      // Build auth user
      const authUser: Auth.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role === "ADMIN" ? "ADMIN" : "USER",
      };

      // Verify admin role using shared auth package
      const adminCheck = Auth.Permissions.requireAdmin(authUser);
      if (adminCheck.TAG === "Error") {
        throw new Error("Access denied: Admin role required");
      }

      // Load JWT configuration
      const configResult = Auth.Config.loadTokenConfig();
      if (configResult.TAG === "Error") {
        throw new Error("Server configuration error: " + configResult._0);
      }

      // Generate JWT token
      const tokenResult = await Auth.Jwt.sign(authUser, configResult._0);
      console.log("tokenResult: ", tokenResult);
      if (tokenResult.TAG === "Error") {
        throw new Error("Failed to generate token");
      }

      const token = tokenResult._0;

      return {
        token,
        user,
      };
    },
  }),

  createUser: t.field({
    type: User,
    description: "Create a new user",
    args: {
      input: t.arg({ type: CreateUserInput, required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      // Authorization: Admin only
      const authResult = Auth.Permissions.authorize(
        ctx.user || undefined,
        ["user", "create"],
        undefined,
        undefined,
      );

      if (authResult.TAG === "Error") {
        throw new Error(formatAuthError(authResult._0));
      }

      // Hash password using shared auth package
      const hashResult = await Auth.Password.hash(
        args.input.password,
        undefined,
      );
      if (hashResult.TAG === "Error") {
        throw new Error("Failed to hash password");
      }
      const passwordHash = hashResult._0;

      // Normalize role to uppercase
      const role = args.input.role.toUpperCase();
      if (!["USER", "ADMIN"].includes(role)) {
        throw new Error("Invalid role. Must be USER or ADMIN");
      }

      // Insert user and fetch the created user in one query
      await Effect.runPromise(
        ctx.database.execute(
          "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?) RETURNING id",
          [args.input.username, args.input.email, passwordHash, role],
        ),
      );

      // Note: SQLite RETURNING doesn't work with better-sqlite3's execute, so we need to query
      // by the most recently created user for this email
      const users = await Effect.runPromise(
        ctx.database.query<UserRow>(
          "SELECT id, name, email, password_hash, role, created_at, updated_at FROM users WHERE email = ? ORDER BY created_at DESC LIMIT 1",
          [args.input.email],
        ),
      );

      if (users.length === 0) {
        throw new Error("Failed to retrieve created user");
      }

      return users[0];
    },
  }),

  updateUser: t.field({
    type: User,
    description: "Update an existing user",
    args: {
      id: t.arg.id({ required: true }),
      input: t.arg({ type: UpdateUserInput, required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      // Authorization: Admin only
      const authResult = Auth.Permissions.authorize(
        ctx.user || undefined,
        ["user", "update"],
        undefined,
        undefined,
      );

      if (authResult.TAG === "Error") {
        throw new Error(formatAuthError(authResult._0));
      }

      const updates: string[] = [];
      const params: unknown[] = [];

      if (args.input.username) {
        updates.push("name = ?");
        params.push(args.input.username);
      }
      if (args.input.email) {
        updates.push("email = ?");
        params.push(args.input.email);
      }
      if (args.input.password) {
        const passwordHash = await bcrypt.hash(args.input.password, 10);
        updates.push("password_hash = ?");
        params.push(passwordHash);
      }
      if (args.input.role) {
        const role = args.input.role.toUpperCase();
        if (!["USER", "ADMIN"].includes(role)) {
          throw new Error("Invalid role. Must be USER or ADMIN");
        }
        updates.push("role = ?");
        params.push(role);
      }

      if (updates.length === 0) {
        throw new Error("No fields to update");
      }

      updates.push("updated_at = datetime('now')");
      params.push(args.id);

      const query = `UPDATE users SET ${updates.join(", ")} WHERE id = ?`;
      await Effect.runPromise(ctx.database.execute(query, params));

      // Fetch and return the updated user
      const users = await Effect.runPromise(
        ctx.database.query<UserRow>(
          "SELECT id, name, email, password_hash, role, created_at, updated_at FROM users WHERE id = ?",
          [args.id],
        ),
      );

      if (users.length === 0) {
        throw new Error("User not found");
      }

      return users[0];
    },
  }),

  deleteUser: t.field({
    type: DeletePayload,
    description: "Delete a user",
    args: {
      id: t.arg.id({ required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      // Authorization: Admin only
      const authResult = Auth.Permissions.authorize(
        ctx.user || undefined,
        ["user", "delete"],
        undefined,
        undefined,
      );

      if (authResult.TAG === "Error") {
        throw new Error(formatAuthError(authResult._0));
      }

      const result = await Effect.runPromise(
        ctx.database.execute("DELETE FROM users WHERE id = ?", [args.id]),
      );

      if (result.changes === 0) {
        throw new Error("User not found");
      }

      return {
        id: args.id,
        success: true,
      };
    },
  }),
}));
