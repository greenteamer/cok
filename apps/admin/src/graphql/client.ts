import { GraphQLClient } from 'graphql-request'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/graphql'

// Create a singleton GraphQL client
export const graphqlClient = new GraphQLClient(API_URL, {
  headers: {},
})

// Helper to set the auth token in headers
export const setAuthToken = (token: string | null) => {
  if (token) {
    graphqlClient.setHeader('Authorization', `Bearer ${token}`)
  } else {
    graphqlClient.setHeader('Authorization', '')
  }
}

// Helper to get the current token from localStorage
export const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token')
}
