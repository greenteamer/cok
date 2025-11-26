import { gql } from 'graphql-request'
import {
  CreateUserDocument,
  UpdateUserDocument,
  DeleteUserDocument,
  LoginAdminDocument
} from '../../generated/graphql'

// Legacy gql exports for backward compatibility
export const CREATE_USER = gql`
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      id
      username
      email
      role
      createdAt
      updatedAt
    }
  }
`

export const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
    updateUser(id: $id, input: $input) {
      id
      username
      email
      role
      createdAt
      updatedAt
    }
  }
`

export const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id) {
      id
      success
    }
  }
`

export const LOGIN_ADMIN = gql`
  mutation LoginAdmin($username: String!, $password: String!) {
    loginAdmin(username: $username, password: $password) {
      token
      user {
        id
        username
        email
        role
      }
    }
  }
`

// Typed document node exports (use these for type safety)
export { CreateUserDocument, UpdateUserDocument, DeleteUserDocument, LoginAdminDocument }
