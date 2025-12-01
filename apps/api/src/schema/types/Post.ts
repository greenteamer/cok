import { builder } from "../builder.js";
import { Effect } from "effect";
import * as Auth from "@cok/auth";
import { formatAuthError } from "../../utils/authErrors.js";

// Post database row interface
interface PostRow {
  id: string;
  author_id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: "DRAFT" | "PUBLISHED";
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  og_image_url: string | null;
  tags: string | null; // JSON array stored as string
  created_at: string;
  updated_at: string;
}

// User row interface (for author resolver)
interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  created_at: string;
  updated_at: string;
}

// PostStatus enum
export const PostStatus = builder.enumType("PostStatus", {
  values: ["DRAFT", "PUBLISHED"] as const,
  description: "Publication status of a post",
});

// Post GraphQL type
export const Post = builder.objectRef<PostRow>("Post").implement({
  description: "A blog post or article",
  fields: (t) => ({
    id: t.exposeID("id"),
    author: t.field({
      type: "User",
      description: "The author of this post",
      resolve: async (parent, _args, ctx) => {
        const users = await Effect.runPromise(
          ctx.database.query<UserRow>(
            "SELECT id, name, email, password_hash, role, created_at, updated_at FROM users WHERE id = ?",
            [parent.author_id]
          )
        );
        if (users.length === 0) {
          throw new Error("Author not found");
        }
        return users[0];
      },
    }),
    title: t.exposeString("title"),
    slug: t.exposeString("slug", {
      description: "URL-friendly slug for the post",
    }),
    content: t.exposeString("content", {
      description: "The main content of the post",
    }),
    excerpt: t.string({
      nullable: true,
      resolve: (parent) => parent.excerpt,
      description: "Short excerpt or summary",
    }),
    status: t.field({
      type: PostStatus,
      resolve: (parent) => parent.status,
      description: "Publication status",
    }),
    publishedAt: t.string({
      nullable: true,
      resolve: (parent) => parent.published_at,
      description: "Date and time when the post was published",
    }),
    metaTitle: t.string({
      nullable: true,
      resolve: (parent) => parent.meta_title,
      description: "SEO meta title",
    }),
    metaDescription: t.string({
      nullable: true,
      resolve: (parent) => parent.meta_description,
      description: "SEO meta description",
    }),
    metaKeywords: t.string({
      nullable: true,
      resolve: (parent) => parent.meta_keywords,
      description: "SEO meta keywords",
    }),
    ogImageUrl: t.string({
      nullable: true,
      resolve: (parent) => parent.og_image_url,
      description: "Open Graph image URL",
    }),
    tags: t.stringList({
      resolve: (parent) => {
        if (!parent.tags) return [];
        try {
          const parsed = JSON.parse(parent.tags);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      },
      description: "Tags for categorizing the post",
    }),
    createdAt: t.exposeString("created_at"),
    updatedAt: t.exposeString("updated_at"),
  }),
});

// Input types
export const CreatePostInput = builder.inputType("CreatePostInput", {
  fields: (t) => ({
    authorId: t.id({ required: true }),
    title: t.string({ required: true }),
    slug: t.string({ required: true }),
    content: t.string({ required: true }),
    excerpt: t.string({ required: false }),
    status: t.field({ type: PostStatus, required: false }),
    publishedAt: t.string({ required: false }),
    metaTitle: t.string({ required: false }),
    metaDescription: t.string({ required: false }),
    metaKeywords: t.string({ required: false }),
    ogImageUrl: t.string({ required: false }),
    tags: t.stringList({ required: false }),
  }),
});

export const UpdatePostInput = builder.inputType("UpdatePostInput", {
  fields: (t) => ({
    title: t.string({ required: false }),
    slug: t.string({ required: false }),
    content: t.string({ required: false }),
    excerpt: t.string({ required: false }),
    status: t.field({ type: PostStatus, required: false }),
    publishedAt: t.string({ required: false }),
    metaTitle: t.string({ required: false }),
    metaDescription: t.string({ required: false }),
    metaKeywords: t.string({ required: false }),
    ogImageUrl: t.string({ required: false }),
    tags: t.stringList({ required: false }),
  }),
});

export const PostFilters = builder.inputType("PostFilters", {
  fields: (t) => ({
    authorId: t.id({ required: false }),
    status: t.field({ type: PostStatus, required: false }),
    tag: t.string({ required: false }),
  }),
});

// Helper function to validate slug format
function validateSlug(slug: string): void {
  const slugPattern = /^[a-z0-9-]+$/;
  if (!slugPattern.test(slug)) {
    throw new Error(
      "Invalid slug format. Slug must contain only lowercase letters, numbers, and hyphens."
    );
  }
}

// Post queries
builder.queryFields((t) => ({
  posts: t.field({
    type: [Post],
    description: "Get a paginated list of posts",
    args: {
      limit: t.arg.int({ required: true }),
      offset: t.arg.int({ required: true }),
      sort: t.arg.string({ required: false }),
      filters: t.arg({ type: PostFilters, required: false }),
    },
    resolve: async (_parent, args, ctx) => {
      // Build WHERE clause
      const whereClauses: string[] = [];
      const params: unknown[] = [];

      if (args.filters?.authorId) {
        whereClauses.push("author_id = ?");
        params.push(args.filters.authorId);
      }

      if (args.filters?.status) {
        whereClauses.push("status = ?");
        params.push(args.filters.status);
      }

      if (args.filters?.tag) {
        // SQLite JSON_EXTRACT to filter by tag
        whereClauses.push("EXISTS (SELECT 1 FROM json_each(tags) WHERE value = ?)");
        params.push(args.filters.tag);
      }

      const whereClause =
        whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

      // Parse sort parameter
      let orderBy = "created_at DESC";
      if (args.sort) {
        const [field, order] = args.sort.split("_");
        const validFields = [
          "id",
          "title",
          "slug",
          "status",
          "published_at",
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

      params.push(args.limit, args.offset);

      const query = `
        SELECT id, author_id, title, slug, content, excerpt, status, published_at,
               meta_title, meta_description, meta_keywords, og_image_url, tags,
               created_at, updated_at
        FROM posts
        ${whereClause}
        ORDER BY ${orderBy}
        LIMIT ? OFFSET ?
      `;

      const posts = await Effect.runPromise(
        ctx.database.query<PostRow>(query, params)
      );

      return posts;
    },
  }),

  postsCount: t.field({
    type: "Int",
    description: "Get total count of posts",
    args: {
      filters: t.arg({ type: PostFilters, required: false }),
    },
    resolve: async (_parent, args, ctx) => {
      const whereClauses: string[] = [];
      const params: unknown[] = [];

      if (args.filters?.authorId) {
        whereClauses.push("author_id = ?");
        params.push(args.filters.authorId);
      }

      if (args.filters?.status) {
        whereClauses.push("status = ?");
        params.push(args.filters.status);
      }

      if (args.filters?.tag) {
        whereClauses.push("EXISTS (SELECT 1 FROM json_each(tags) WHERE value = ?)");
        params.push(args.filters.tag);
      }

      const whereClause =
        whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

      const result = await Effect.runPromise(
        ctx.database.query<{ count: number }>(
          `SELECT COUNT(*) as count FROM posts ${whereClause}`,
          params
        )
      );

      return result[0]?.count || 0;
    },
  }),

  post: t.field({
    type: Post,
    description: "Get a single post by ID",
    nullable: true,
    args: {
      id: t.arg.id({ required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      const posts = await Effect.runPromise(
        ctx.database.query<PostRow>(
          `SELECT id, author_id, title, slug, content, excerpt, status, published_at,
                  meta_title, meta_description, meta_keywords, og_image_url, tags,
                  created_at, updated_at
           FROM posts WHERE id = ?`,
          [args.id]
        )
      );

      if (posts.length === 0) {
        return null;
      }

      return posts[0];
    },
  }),

  postBySlug: t.field({
    type: Post,
    description: "Get a single post by slug",
    nullable: true,
    args: {
      slug: t.arg.string({ required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      const posts = await Effect.runPromise(
        ctx.database.query<PostRow>(
          `SELECT id, author_id, title, slug, content, excerpt, status, published_at,
                  meta_title, meta_description, meta_keywords, og_image_url, tags,
                  created_at, updated_at
           FROM posts WHERE slug = ?`,
          [args.slug]
        )
      );

      if (posts.length === 0) {
        return null;
      }

      return posts[0];
    },
  }),
}));

// Post mutations
builder.mutationFields((t) => ({
  createPost: t.field({
    type: Post,
    description: "Create a new post",
    args: {
      input: t.arg({ type: CreatePostInput, required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      // Authorization: Authenticated users only
      const authResult = Auth.Permissions.authorize(
        ctx.user || undefined,
        ["post", "create"],
        undefined,
        undefined,
      );

      if (authResult.TAG === "Error") {
        throw new Error(formatAuthError(authResult._0));
      }

      // Validate slug format
      validateSlug(args.input.slug);

      // Serialize tags to JSON
      const tagsJson = args.input.tags
        ? JSON.stringify(args.input.tags)
        : "[]";

      // Use default status if not provided
      const status = args.input.status || "DRAFT";

      try {
        // Insert post
        await Effect.runPromise(
          ctx.database.execute(
            `INSERT INTO posts (
              author_id, title, slug, content, excerpt, status, published_at,
              meta_title, meta_description, meta_keywords, og_image_url, tags
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              args.input.authorId,
              args.input.title,
              args.input.slug,
              args.input.content,
              args.input.excerpt || null,
              status,
              args.input.publishedAt || null,
              args.input.metaTitle || null,
              args.input.metaDescription || null,
              args.input.metaKeywords || null,
              args.input.ogImageUrl || null,
              tagsJson,
            ]
          )
        );

        // Fetch the created post
        const posts = await Effect.runPromise(
          ctx.database.query<PostRow>(
            `SELECT id, author_id, title, slug, content, excerpt, status, published_at,
                    meta_title, meta_description, meta_keywords, og_image_url, tags,
                    created_at, updated_at
             FROM posts WHERE slug = ? ORDER BY created_at DESC LIMIT 1`,
            [args.input.slug]
          )
        );

        if (posts.length === 0) {
          throw new Error("Failed to retrieve created post");
        }

        return posts[0];
      } catch (error) {
        // Handle unique constraint violation for slug
        if (
          error instanceof Error &&
          error.message.includes("UNIQUE constraint")
        ) {
          throw new Error(
            `A post with slug "${args.input.slug}" already exists`
          );
        }
        throw error;
      }
    },
  }),

  updatePost: t.field({
    type: Post,
    description: "Update an existing post",
    args: {
      id: t.arg.id({ required: true }),
      input: t.arg({ type: UpdatePostInput, required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      // Authorization: Fetch post for ownership check
      const posts = await Effect.runPromise(
        ctx.database.query<PostRow>(
          "SELECT author_id FROM posts WHERE id = ?",
          [args.id],
        ),
      );

      if (posts.length === 0) {
        throw new Error("Post not found");
      }

      const authResult = Auth.Permissions.authorize(
        ctx.user || undefined,
        ["post", "update"],
        {
          resourceType: "post",
          ownerId: posts[0].author_id,
        },
        undefined,
      );

      if (authResult.TAG === "Error") {
        throw new Error(formatAuthError(authResult._0));
      }

      const updates: string[] = [];
      const params: unknown[] = [];

      if (args.input.title !== undefined) {
        updates.push("title = ?");
        params.push(args.input.title);
      }
      if (args.input.slug !== undefined) {
        validateSlug(args.input.slug);
        updates.push("slug = ?");
        params.push(args.input.slug);
      }
      if (args.input.content !== undefined) {
        updates.push("content = ?");
        params.push(args.input.content);
      }
      if (args.input.excerpt !== undefined) {
        updates.push("excerpt = ?");
        params.push(args.input.excerpt);
      }
      if (args.input.status !== undefined) {
        updates.push("status = ?");
        params.push(args.input.status);
      }
      if (args.input.publishedAt !== undefined) {
        updates.push("published_at = ?");
        params.push(args.input.publishedAt);
      }
      if (args.input.metaTitle !== undefined) {
        updates.push("meta_title = ?");
        params.push(args.input.metaTitle);
      }
      if (args.input.metaDescription !== undefined) {
        updates.push("meta_description = ?");
        params.push(args.input.metaDescription);
      }
      if (args.input.metaKeywords !== undefined) {
        updates.push("meta_keywords = ?");
        params.push(args.input.metaKeywords);
      }
      if (args.input.ogImageUrl !== undefined) {
        updates.push("og_image_url = ?");
        params.push(args.input.ogImageUrl);
      }
      if (args.input.tags !== undefined) {
        updates.push("tags = ?");
        params.push(JSON.stringify(args.input.tags));
      }

      if (updates.length === 0) {
        throw new Error("No fields to update");
      }

      // Always update updated_at
      updates.push("updated_at = datetime('now')");
      params.push(args.id);

      try {
        const query = `UPDATE posts SET ${updates.join(", ")} WHERE id = ?`;
        await Effect.runPromise(ctx.database.execute(query, params));

        // Fetch and return the updated post
        const posts = await Effect.runPromise(
          ctx.database.query<PostRow>(
            `SELECT id, author_id, title, slug, content, excerpt, status, published_at,
                    meta_title, meta_description, meta_keywords, og_image_url, tags,
                    created_at, updated_at
             FROM posts WHERE id = ?`,
            [args.id]
          )
        );

        if (posts.length === 0) {
          throw new Error("Post not found");
        }

        return posts[0];
      } catch (error) {
        // Handle unique constraint violation for slug
        if (
          error instanceof Error &&
          error.message.includes("UNIQUE constraint")
        ) {
          throw new Error(
            `A post with slug "${args.input.slug}" already exists`
          );
        }
        throw error;
      }
    },
  }),

  deletePost: t.field({
    type: "DeletePayload",
    description: "Delete a post",
    args: {
      id: t.arg.id({ required: true }),
    },
    resolve: async (_parent, args, ctx) => {
      // Authorization: Fetch post for ownership check
      const posts = await Effect.runPromise(
        ctx.database.query<PostRow>(
          "SELECT author_id FROM posts WHERE id = ?",
          [args.id],
        ),
      );

      if (posts.length === 0) {
        throw new Error("Post not found");
      }

      const authResult = Auth.Permissions.authorize(
        ctx.user || undefined,
        ["post", "delete"],
        {
          resourceType: "post",
          ownerId: posts[0].author_id,
        },
        undefined,
      );

      if (authResult.TAG === "Error") {
        throw new Error(formatAuthError(authResult._0));
      }

      const result = await Effect.runPromise(
        ctx.database.execute("DELETE FROM posts WHERE id = ?", [args.id])
      );

      if (result.changes === 0) {
        throw new Error("Post not found");
      }

      return {
        id: args.id,
        success: true,
      };
    },
  }),
}));
