import { AuthProvider } from 'react-admin'
import { graphqlClient, setAuthToken } from '../graphql/client'
import { LoginAdminDocument, LoginAdminMutation } from '../generated/graphql'

export const authProvider: AuthProvider = {
  // Called when the user attempts to log in
  login: async ({ username, password }) => {
    try {
      const data = await graphqlClient.request<LoginAdminMutation>(
        LoginAdminDocument,
        {
          username,
          password,
        }
      )

      if (!data.loginAdmin?.token || !data.loginAdmin?.user) {
        throw new Error('No token or user returned from login')
      }

      const { token, user } = data.loginAdmin

      // Store token and user info in localStorage
      localStorage.setItem('auth_token', token)
      localStorage.setItem('auth_user', JSON.stringify(user))

      // Set the token in the GraphQL client headers
      setAuthToken(token)

      return Promise.resolve()
    } catch (error) {
      console.error('Login error:', error)
      return Promise.reject(new Error('Invalid username or password'))
    }
  },

  // Called when the user clicks on the logout button
  logout: () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    setAuthToken(null)
    return Promise.resolve()
  },

  // Called when the API returns an error
  checkError: ({ status }) => {
    if (status === 401 || status === 403) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_user')
      setAuthToken(null)
      return Promise.reject()
    }
    return Promise.resolve()
  },

  // Called when the user navigates to a new location, to check for authentication
  checkAuth: () => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      // Set the token in the GraphQL client headers
      setAuthToken(token)
      return Promise.resolve()
    }
    return Promise.reject()
  },

  // Called when the user navigates to a new location, to check for permissions / roles
  getPermissions: () => {
    const userStr = localStorage.getItem('auth_user')
    if (userStr) {
      const user = JSON.parse(userStr)
      return Promise.resolve(user.role)
    }
    return Promise.resolve()
  },

  // Get the user's identity
  getIdentity: () => {
    const userStr = localStorage.getItem('auth_user')
    if (userStr) {
      const user = JSON.parse(userStr)
      return Promise.resolve({
        id: user.id,
        fullName: user.username,
        avatar: undefined,
      })
    }
    return Promise.reject()
  },
}
