import { gql } from 'graphql-request'
import { GetPostsDocument, GetPostsCountDocument, GetPostDocument } from '../../generated/graphql'

// Legacy gql exports for backward compatibility
export const GET_POSTS = gql`
  query GetPosts($limit: Int!, $offset: Int!, $sort: String, $filters: PostFilters) {
    posts(limit: $limit, offset: $offset, sort: $sort, filters: $filters) {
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

export const GET_POSTS_COUNT = gql`
  query GetPostsCount($filters: PostFilters) {
    postsCount(filters: $filters)
  }
`

export const GET_POST = gql`
  query GetPost($id: ID!) {
    post(id: $id) {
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

// Typed document node exports (use these for type safety)
export { GetPostsDocument, GetPostsCountDocument, GetPostDocument }
