import { DataProvider } from 'react-admin'
import { graphqlClient } from '../graphql/client'
import {
  GET_USERS,
  GET_USERS_COUNT,
  GET_USER,
} from '../graphql/queries/users'
import {
  CREATE_USER,
  UPDATE_USER,
  DELETE_USER,
} from '../graphql/mutations/users'

export const dataProvider: DataProvider = {
  // Get a list of records based on sort, filter, and pagination params
  getList: async (resource, params) => {
    const { page, perPage } = params.pagination
    const { field, order } = params.sort

    const offset = (page - 1) * perPage
    const limit = perPage
    const sort = `${field}_${order}`

    if (resource === 'users') {
      try {
        const [usersData, countData] = await Promise.all([
          graphqlClient.request(GET_USERS, { limit, offset, sort }),
          graphqlClient.request(GET_USERS_COUNT),
        ])

        return {
          data: usersData.users,
          total: countData.usersCount,
        }
      } catch (error) {
        console.error('Error fetching users:', error)
        throw new Error('Failed to fetch users')
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },

  // Get a single record by id
  getOne: async (resource, params) => {
    if (resource === 'users') {
      try {
        const data = await graphqlClient.request(GET_USER, { id: params.id })
        return {
          data: data.user,
        }
      } catch (error) {
        console.error('Error fetching user:', error)
        throw new Error('Failed to fetch user')
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },

  // Get multiple records by an array of ids
  getMany: async (resource, params) => {
    if (resource === 'users') {
      try {
        // Fetch each user individually (could be optimized with a batch query)
        const promises = params.ids.map((id) =>
          graphqlClient.request(GET_USER, { id })
        )
        const results = await Promise.all(promises)
        return {
          data: results.map((result) => result.user),
        }
      } catch (error) {
        console.error('Error fetching users:', error)
        throw new Error('Failed to fetch users')
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },

  // Get the records referenced to another record (e.g., comments for a post)
  getManyReference: async (resource, params) => {
    // Not implemented for initial version
    throw new Error('getManyReference not implemented')
  },

  // Create a record
  create: async (resource, params) => {
    if (resource === 'users') {
      try {
        const data = await graphqlClient.request(CREATE_USER, {
          input: params.data,
        })

        if (!data || !data.createUser) {
          throw new Error('No data returned from createUser mutation')
        }

        return {
          data: data.createUser,
        }
      } catch (error) {
        console.error('Error creating user:', error)
        // Extract error message from GraphQL error if available
        const message = error instanceof Error ? error.message : 'Failed to create user'
        throw new Error(message)
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },

  // Update a record
  update: async (resource, params) => {
    if (resource === 'users') {
      try {
        // Only include editable fields, filter out read-only fields like id, createdAt, updatedAt
        const input: Record<string, unknown> = {}
        const editableFields = ['username', 'email', 'password', 'role']

        for (const field of editableFields) {
          const value = params.data[field]
          // Only include non-empty values
          if (value !== undefined && value !== null && value !== '') {
            input[field] = value
          }
        }

        const data = await graphqlClient.request(UPDATE_USER, {
          id: params.id,
          input,
        })

        if (!data || !data.updateUser) {
          throw new Error('No data returned from updateUser mutation')
        }

        return {
          data: data.updateUser,
        }
      } catch (error) {
        console.error('Error updating user:', error)
        // Extract error message from GraphQL error if available
        const message = error instanceof Error ? error.message : 'Failed to update user'
        throw new Error(message)
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },

  // Update multiple records
  updateMany: async (resource, params) => {
    if (resource === 'users') {
      try {
        const promises = params.ids.map((id) =>
          graphqlClient.request(UPDATE_USER, {
            id,
            input: params.data,
          })
        )
        await Promise.all(promises)
        return {
          data: params.ids,
        }
      } catch (error) {
        console.error('Error updating users:', error)
        throw new Error('Failed to update users')
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },

  // Delete a record
  delete: async (resource, params) => {
    if (resource === 'users') {
      try {
        const data = await graphqlClient.request(DELETE_USER, {
          id: params.id,
        })
        return {
          data: { id: data.deleteUser.id },
        }
      } catch (error) {
        console.error('Error deleting user:', error)
        throw new Error('Failed to delete user')
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },

  // Delete multiple records
  deleteMany: async (resource, params) => {
    if (resource === 'users') {
      try {
        const promises = params.ids.map((id) =>
          graphqlClient.request(DELETE_USER, { id })
        )
        await Promise.all(promises)
        return {
          data: params.ids,
        }
      } catch (error) {
        console.error('Error deleting users:', error)
        throw new Error('Failed to delete users')
      }
    }

    throw new Error(`Unknown resource: ${resource}`)
  },
}
