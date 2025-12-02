import { gql } from 'graphql-request'
import { CreatePostDocument, UpdatePostDocument, DeletePostDocument } from '../../generated/graphql'

// Legacy gql exports for backward compatibility
export const CREATE_POST = gql`
  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) {
      id
      title
      slug
      content
      excerpt
      status
      publishedAt
      author {
        id
        username
        email
      }
      tags
      metaTitle
      metaDescription
      metaKeywords
      ogImageUrl
      createdAt
      updatedAt
    }
  }
`

export const UPDATE_POST = gql`
  mutation UpdatePost($id: ID!, $input: UpdatePostInput!) {
    updatePost(id: $id, input: $input) {
      id
      title
      slug
      content
      excerpt
      status
      publishedAt
      author {
        id
        username
        email
      }
      tags
      metaTitle
      metaDescription
      metaKeywords
      ogImageUrl
      createdAt
      updatedAt
    }
  }
`

export const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id) {
      success
      id
    }
  }
`

// Typed document node exports (use these for type safety)
export { CreatePostDocument, UpdatePostDocument, DeletePostDocument }
