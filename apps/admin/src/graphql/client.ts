import { GraphQLClient } from 'graphql-request'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/graphql'

// Helper to get the current token from localStorage
export const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token')
}

// Create a singleton GraphQL client with dynamic auth header
export const graphqlClient = new GraphQLClient(API_URL, {
  headers: {},
  requestMiddleware: (request) => {
    const token = getAuthToken()
    if (token) {
      return {
        ...request,
        headers: {
          ...request.headers,
          Authorization: `Bearer ${token}`,
        },
      }
    }
    return request
  },
})

// Helper to set the auth token in headers (kept for compatibility)
export const setAuthToken = (token: string | null) => {
  // Token is now read dynamically from localStorage via requestMiddleware
  // This function is kept for backward compatibility but doesn't need to do anything
  if (token) {
    // Token will be picked up automatically by requestMiddleware
  } else {
    // Token removal is handled by requestMiddleware checking localStorage
  }
}
