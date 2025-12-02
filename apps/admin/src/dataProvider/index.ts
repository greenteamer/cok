import { DataProvider } from "react-admin";
import { graphqlClient } from "../graphql/client";
import {
  GetUsersDocument,
  GetUsersCountDocument,
  GetUserDocument,
  GetUsersQuery,
  GetUsersCountQuery,
  GetUserQuery,
} from "../generated/graphql";
import {
  CreateUserDocument,
  UpdateUserDocument,
  DeleteUserDocument,
  CreateUserMutation,
  UpdateUserMutation,
  DeleteUserMutation,
  UpdateUserInput,
} from "../generated/graphql";
import {
  GetPostsDocument,
  GetPostsCountDocument,
  GetPostDocument,
  GetPostsQuery,
  GetPostsCountQuery,
  GetPostQuery,
} from "../generated/graphql";
import {
  CreatePostDocument,
  UpdatePostDocument,
  DeletePostDocument,
  CreatePostMutation,
  UpdatePostMutation,
  DeletePostMutation,
  UpdatePostInput,
  CreatePostInput,
} from "../generated/graphql";

export const dataProvider: DataProvider = {
  // Get a list of records based on sort, filter, and pagination params
  getList: async (resource, params) => {
    const { page = 0, perPage = 0 } = params.pagination || {};
    const { field, order } = params.sort || {};

    const offset = (page - 1) * perPage;
    const limit = perPage;
    const sort = `${field}_${order}`;

    if (resource === "users") {
      try {
        const [usersData, countData] = await Promise.all([
          graphqlClient.request<GetUsersQuery>(GetUsersDocument, {
            limit,
            offset,
            sort,
          }),
          graphqlClient.request<GetUsersCountQuery>(GetUsersCountDocument),
        ]);

        return {
          data: (usersData.users ?? []) as any,
          total: countData.usersCount ?? 0,
        };
      } catch (error) {
        console.error("Error fetching users:", error);
        throw new Error("Failed to fetch users");
      }
    }

    if (resource === "posts") {
      try {
        // Build filters object
        const filters: any = {};
        if (params.filter?.status) {
          filters.status = params.filter.status;
        }

        const [postsData, countData] = await Promise.all([
          graphqlClient.request<GetPostsQuery>(GetPostsDocument, {
            limit,
            offset,
            sort,
            filters: Object.keys(filters).length > 0 ? filters : undefined,
          }),
          graphqlClient.request<GetPostsCountQuery>(GetPostsCountDocument, {
            filters: Object.keys(filters).length > 0 ? filters : undefined,
          }),
        ]);

        return {
          data: (postsData.posts ?? []) as any,
          total: countData.postsCount ?? 0,
        };
      } catch (error) {
        console.error("Error fetching posts:", error);
        throw new Error("Failed to fetch posts");
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },

  // Get a single record by id
  getOne: async (resource, params) => {
    if (resource === "users") {
      try {
        const data = await graphqlClient.request<GetUserQuery>(
          GetUserDocument,
          { id: params.id }
        );

        if (!data.user) {
          throw new Error(`User with id ${params.id} not found`);
        }

        return {
          data: data.user as any,
        };
      } catch (error) {
        console.error("Error fetching user:", error);
        throw new Error("Failed to fetch user");
      }
    }

    if (resource === "posts") {
      try {
        const data = await graphqlClient.request<GetPostQuery>(
          GetPostDocument,
          { id: params.id }
        );

        if (!data.post) {
          throw new Error(`Post with id ${params.id} not found`);
        }

        return {
          data: data.post as any,
        };
      } catch (error) {
        console.error("Error fetching post:", error);
        throw new Error("Failed to fetch post");
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },

  // Get multiple records by an array of ids
  getMany: async (resource, params) => {
    if (resource === "users") {
      try {
        // Fetch each user individually (could be optimized with a batch query)
        const promises = params.ids.map((id) =>
          graphqlClient.request<GetUserQuery>(GetUserDocument, {
            id: String(id),
          })
        );
        const results = await Promise.all(promises);
        return {
          data: results.map((result) => result.user).filter(Boolean) as any,
        };
      } catch (error) {
        console.error("Error fetching users:", error);
        throw new Error("Failed to fetch users");
      }
    }

    if (resource === "posts") {
      try {
        // Fetch each post individually (could be optimized with a batch query)
        const promises = params.ids.map((id) =>
          graphqlClient.request<GetPostQuery>(GetPostDocument, {
            id: String(id),
          })
        );
        const results = await Promise.all(promises);
        return {
          data: results.map((result) => result.post).filter(Boolean) as any,
        };
      } catch (error) {
        console.error("Error fetching posts:", error);
        throw new Error("Failed to fetch posts");
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },

  // Get the records referenced to another record (e.g., comments for a post)
  getManyReference: async () => {
    // Not implemented for initial version
    throw new Error("getManyReference not implemented");
  },

  // Create a record
  create: async (resource, params) => {
    if (resource === "users") {
      try {
        const data = await graphqlClient.request<CreateUserMutation>(
          CreateUserDocument,
          {
            input: {
              username: params.data.username,
              email: params.data.email,
              password: params.data.password,
              role: params.data.role,
            },
          }
        );

        if (!data || !data.createUser) {
          throw new Error("No data returned from createUser mutation");
        }

        return {
          data: data.createUser as any,
        };
      } catch (error) {
        console.error("Error creating user:", error);
        const message =
          error instanceof Error ? error.message : "Failed to create user";
        throw new Error(message);
      }
    }

    if (resource === "posts") {
      try {
        const input: CreatePostInput = {
          authorId: params.data.authorId,
          title: params.data.title,
          slug: params.data.slug,
          content: params.data.content,
          excerpt: params.data.excerpt || undefined,
          status: params.data.status || undefined,
          publishedAt: params.data.publishedAt || undefined,
          tags: params.data.tags || undefined,
          metaTitle: params.data.metaTitle || undefined,
          metaDescription: params.data.metaDescription || undefined,
          metaKeywords: params.data.metaKeywords || undefined,
          ogImageUrl: params.data.ogImageUrl || undefined,
        };

        const data = await graphqlClient.request<CreatePostMutation>(
          CreatePostDocument,
          { input }
        );

        if (!data || !data.createPost) {
          throw new Error("No data returned from createPost mutation");
        }

        return {
          data: data.createPost as any,
        };
      } catch (error) {
        console.error("Error creating post:", error);
        const message =
          error instanceof Error ? error.message : "Failed to create post";
        throw new Error(message);
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },

  // Update a record
  update: async (resource, params) => {
    if (resource === "users") {
      try {
        // Only include editable fields, filter out read-only fields like id, createdAt, updatedAt
        const input: Partial<UpdateUserInput> = {};
        const editableFields = ["username", "email", "password", "role"] as const;

        for (const field of editableFields) {
          const value = params.data[field];
          // Only include non-empty values
          if (value !== undefined && value !== null && value !== "") {
            input[field] = value;
          }
        }

        const data = await graphqlClient.request<UpdateUserMutation>(
          UpdateUserDocument,
          {
            id: String(params.id),
            input: input as UpdateUserInput,
          }
        );

        if (!data || !data.updateUser) {
          throw new Error("No data returned from updateUser mutation");
        }

        return {
          data: data.updateUser as any,
        };
      } catch (error) {
        console.error("Error updating user:", error);
        const message =
          error instanceof Error ? error.message : "Failed to update user";
        throw new Error(message);
      }
    }

    if (resource === "posts") {
      try {
        // Only include editable fields, filter out read-only fields
        const input: Partial<UpdatePostInput> = {};
        const editableFields = [
          "title",
          "slug",
          "content",
          "excerpt",
          "status",
          "publishedAt",
          "tags",
          "metaTitle",
          "metaDescription",
          "metaKeywords",
          "ogImageUrl",
        ] as const;

        for (const field of editableFields) {
          const value = params.data[field];
          // Only include non-empty values (but allow empty strings for optional text fields)
          if (value !== undefined && value !== null) {
            input[field] = value;
          }
        }

        const data = await graphqlClient.request<UpdatePostMutation>(
          UpdatePostDocument,
          {
            id: String(params.id),
            input: input as UpdatePostInput,
          }
        );

        if (!data || !data.updatePost) {
          throw new Error("No data returned from updatePost mutation");
        }

        return {
          data: data.updatePost as any,
        };
      } catch (error) {
        console.error("Error updating post:", error);
        const message =
          error instanceof Error ? error.message : "Failed to update post";
        throw new Error(message);
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },

  // Update multiple records
  updateMany: async (resource, params) => {
    if (resource === "users") {
      try {
        const promises = params.ids.map((id) =>
          graphqlClient.request<UpdateUserMutation>(UpdateUserDocument, {
            id: String(id),
            input: params.data as UpdateUserInput,
          })
        );
        await Promise.all(promises);
        return {
          data: params.ids,
        };
      } catch (error) {
        console.error("Error updating users:", error);
        throw new Error("Failed to update users");
      }
    }

    if (resource === "posts") {
      try {
        const promises = params.ids.map((id) =>
          graphqlClient.request<UpdatePostMutation>(UpdatePostDocument, {
            id: String(id),
            input: params.data as UpdatePostInput,
          })
        );
        await Promise.all(promises);
        return {
          data: params.ids,
        };
      } catch (error) {
        console.error("Error updating posts:", error);
        throw new Error("Failed to update posts");
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },

  // Delete a record
  delete: async (resource, params) => {
    if (resource === "users") {
      try {
        const data = await graphqlClient.request<DeleteUserMutation>(
          DeleteUserDocument,
          {
            id: String(params.id),
          }
        );

        if (!data.deleteUser?.id) {
          throw new Error("No id returned from deleteUser mutation");
        }

        return {
          data: { id: data.deleteUser.id } as any,
        };
      } catch (error) {
        console.error("Error deleting user:", error);
        throw new Error("Failed to delete user");
      }
    }

    if (resource === "posts") {
      try {
        const data = await graphqlClient.request<DeletePostMutation>(
          DeletePostDocument,
          {
            id: String(params.id),
          }
        );

        if (!data.deletePost?.id) {
          throw new Error("No id returned from deletePost mutation");
        }

        return {
          data: { id: data.deletePost.id } as any,
        };
      } catch (error) {
        console.error("Error deleting post:", error);
        throw new Error("Failed to delete post");
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },

  // Delete multiple records
  deleteMany: async (resource, params) => {
    if (resource === "users") {
      try {
        const promises = params.ids.map((id) =>
          graphqlClient.request<DeleteUserMutation>(DeleteUserDocument, {
            id: String(id),
          })
        );
        await Promise.all(promises);
        return {
          data: params.ids,
        };
      } catch (error) {
        console.error("Error deleting users:", error);
        throw new Error("Failed to delete users");
      }
    }

    if (resource === "posts") {
      try {
        const promises = params.ids.map((id) =>
          graphqlClient.request<DeletePostMutation>(DeletePostDocument, {
            id: String(id),
          })
        );
        await Promise.all(promises);
        return {
          data: params.ids,
        };
      } catch (error) {
        console.error("Error deleting posts:", error);
        throw new Error("Failed to delete posts");
      }
    }

    throw new Error(`Unknown resource: ${resource}`);
  },
};
