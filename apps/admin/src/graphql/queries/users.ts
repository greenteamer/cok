import { gql } from 'graphql-request'

export const GET_USERS = gql`
  query GetUsers($limit: Int!, $offset: Int!, $sort: String) {
    users(limit: $limit, offset: $offset, sort: $sort) {
      id
      username
      email
      role
      createdAt
      updatedAt
    }
  }
`

export const GET_USERS_COUNT = gql`
  query GetUsersCount {
    usersCount
  }
`

export const GET_USER = gql`
  query GetUser($id: ID!) {
    user(id: $id) {
      id
      username
      email
      role
      createdAt
      updatedAt
    }
  }
`
