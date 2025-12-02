# admin-posts-management

## Purpose

Provide CRUD interface for managing posts in the React Admin application with type-safe GraphQL operations.

## ADDED Requirements

### Requirement: Posts Resource Registration

The system SHALL register a posts resource in the React Admin application.

#### Scenario: Posts resource available in admin
- **WHEN** the admin application renders
- **THEN** a posts resource is registered with React Admin
- **AND** the resource includes list, show, edit, and create components
- **AND** the posts resource appears in the navigation menu
- **AND** users can navigate to `/posts` to view the posts list

### Requirement: Posts List View

The system SHALL provide a list view for browsing all posts with filtering and sorting capabilities.

#### Scenario: View posts list
- **WHEN** an admin navigates to the posts resource
- **THEN** a paginated list of posts is displayed
- **AND** the list includes columns: id, title, slug, status, author username, publishedAt, createdAt, updatedAt
- **AND** pagination controls are available
- **AND** sorting by column is supported
- **AND** the list fetches data using the GraphQL `posts` query

#### Scenario: Filter posts by status
- **WHEN** an admin applies a status filter in the posts list
- **THEN** only posts with the selected status (DRAFT or PUBLISHED) are displayed
- **AND** the filter uses the PostFilters input type from the GraphQL API

#### Scenario: Posts list displays author information
- **WHEN** the posts list is rendered
- **THEN** each post row shows the author's username
- **AND** the username is resolved from the post's author relationship
- **AND** the GraphQL query includes the author field with username subfield

#### Scenario: Posts list shows edit and delete actions
- **WHEN** the posts list is displayed
- **THEN** each post row includes an EditButton
- **AND** each post row includes a DeleteButton
- **AND** clicking EditButton navigates to the post edit form
- **AND** clicking DeleteButton triggers post deletion after confirmation

### Requirement: Posts Show View

The system SHALL provide a detail view for displaying all post information.

#### Scenario: View post details
- **WHEN** an admin clicks on a post in the list
- **THEN** the post detail view is displayed
- **AND** all post fields are visible: title, slug, content, excerpt, status, publishedAt, metaTitle, metaDescription, metaKeywords, ogImageUrl, tags
- **AND** the author information is displayed (username, email)
- **AND** createdAt and updatedAt timestamps are shown
- **AND** the view includes edit and delete actions
- **AND** the data is fetched using the GraphQL `post(id: ID!)` query

#### Scenario: Show view displays tags array
- **WHEN** a post with tags is viewed in the show view
- **THEN** the tags field displays as a formatted array
- **AND** empty tags display as an empty array or "No tags"

### Requirement: Posts Create Form

The system SHALL provide a creation form for adding new posts.

#### Scenario: Create new post
- **WHEN** an admin clicks the create button in the posts resource
- **THEN** a creation form is displayed with fields:
  - title (required, TextInput)
  - slug (required, TextInput)
  - content (required, TextInput or multiline)
  - excerpt (optional, TextInput)
  - status (optional, SelectInput with DRAFT/PUBLISHED)
  - publishedAt (optional, DateTimeInput)
  - metaTitle (optional, TextInput)
  - metaDescription (optional, TextInput)
  - metaKeywords (optional, TextInput)
  - ogImageUrl (optional, TextInput)
  - tags (optional, ArrayInput)
- **AND** required fields are validated before submission
- **AND** saving the form sends the `createPost` GraphQL mutation
- **AND** successful creation redirects to the posts list or show view
- **AND** the new post appears in the posts list

#### Scenario: Create form sets author automatically
- **WHEN** an admin creates a new post
- **THEN** the authorId is automatically set to the authenticated user's ID
- **AND** the author field is NOT displayed in the create form (set programmatically)

#### Scenario: Create form validates required fields
- **WHEN** an admin attempts to submit the create form without required fields
- **THEN** validation errors are displayed
- **AND** the form highlights missing required fields (title, slug, content)
- **AND** the mutation is NOT sent until validation passes

### Requirement: Posts Edit Form

The system SHALL provide an edit form for modifying existing posts.

#### Scenario: Edit existing post
- **WHEN** an admin edits a post record
- **THEN** an edit form is displayed with current post data pre-filled
- **AND** the form includes all editable fields (same as create form)
- **AND** the form includes validation
- **AND** saving the form sends the `updatePost` GraphQL mutation
- **AND** successful update redirects to the post show view or list
- **AND** the posts list reflects the updated data

#### Scenario: Edit form shows current author
- **WHEN** the edit form is displayed
- **THEN** the current author's username is shown (read-only or disabled field)
- **AND** the author cannot be changed in the edit form

#### Scenario: Edit form handles partial updates
- **WHEN** an admin modifies only some fields in the edit form
- **THEN** only the modified fields are sent in the UpdatePostInput
- **AND** unmodified fields remain unchanged in the database

### Requirement: Posts Delete Operation

The system SHALL support deleting posts with confirmation.

#### Scenario: Delete post with confirmation
- **WHEN** an admin clicks the delete button for a post
- **THEN** a confirmation dialog is shown
- **AND** the dialog warns about permanent deletion
- **AND** confirming sends the `deletePost` GraphQL mutation with the post ID
- **AND** successful deletion removes the post from the list
- **AND** successful deletion shows a success notification

#### Scenario: Delete from list view
- **WHEN** an admin deletes a post from the list view
- **THEN** the post is removed from the current page
- **AND** the list refreshes to show updated data

#### Scenario: Delete from show or edit view
- **WHEN** an admin deletes a post from the show or edit view
- **THEN** the user is redirected to the posts list after successful deletion
- **AND** the deleted post no longer appears in the list

### Requirement: Posts GraphQL Operations

The system SHALL define type-safe GraphQL queries and mutations for posts operations.

#### Scenario: Posts query operations defined
- **WHEN** the GraphQL operations file is created
- **THEN** a `GetPosts` query is defined with parameters: limit, offset, sort, filters
- **AND** a `GetPostsCount` query is defined for pagination
- **AND** a `GetPost` query is defined with parameter: id
- **AND** all queries request appropriate fields matching the admin UI needs

#### Scenario: Posts mutation operations defined
- **WHEN** the GraphQL operations file is created
- **THEN** a `CreatePost` mutation is defined with CreatePostInput parameter
- **AND** an `UpdatePost` mutation is defined with id and UpdatePostInput parameters
- **AND** a `DeletePost` mutation is defined with id parameter
- **AND** all mutations request the full post object in the response

#### Scenario: Type generation includes posts operations
- **WHEN** the GraphQL Code Generator runs
- **THEN** TypeScript types are generated for all posts queries
- **AND** TypeScript types are generated for all posts mutations
- **AND** typed document nodes are exported (GetPostsDocument, CreatePostDocument, etc.)
- **AND** the generated types include post fields and input types

#### Scenario: Posts operations use generated types
- **WHEN** posts components make GraphQL requests
- **THEN** they import typed document nodes from `generated/graphql.ts`
- **AND** the data provider receives type-safe variables and responses
- **AND** TypeScript reports type errors for invalid field access

### Requirement: Posts UI Components Structure

The system SHALL organize posts components following the established admin app patterns.

#### Scenario: Posts resource files created
- **WHEN** the posts resource is implemented
- **THEN** the following files exist:
  - `apps/admin/src/resources/posts/PostList.tsx` (list component)
  - `apps/admin/src/resources/posts/PostShow.tsx` (show component)
  - `apps/admin/src/resources/posts/PostEdit.tsx` (edit component)
  - `apps/admin/src/resources/posts/PostCreate.tsx` (create component)
  - `apps/admin/src/resources/posts/index.ts` (exports all components)
  - `apps/admin/src/graphql/queries/posts.ts` (GraphQL queries)
  - `apps/admin/src/graphql/mutations/posts.ts` (GraphQL mutations)

#### Scenario: Posts components use Material-UI
- **WHEN** posts components are rendered
- **THEN** they use React Admin components (List, Datagrid, SimpleForm, etc.)
- **AND** they use Material-UI components where appropriate
- **AND** the styling is consistent with the users resource
- **AND** the layout is responsive

#### Scenario: Posts resource exports match pattern
- **WHEN** `apps/admin/src/resources/posts/index.ts` is imported
- **THEN** it exports: PostList, PostShow, PostEdit, PostCreate
- **AND** these exports can be imported in App.tsx for resource registration

### Requirement: Posts Resource Integration

The system SHALL integrate the posts resource into the main admin application.

#### Scenario: Posts resource registered in App.tsx
- **WHEN** the App.tsx file is updated
- **THEN** a new Resource component is added for "posts"
- **AND** the Resource includes props: name="posts", list={PostList}, show={PostShow}, edit={PostEdit}, create={PostCreate}
- **AND** the posts resource appears after the users resource
- **AND** the admin app renders without errors

#### Scenario: Navigation includes posts
- **WHEN** the admin application is accessed by an authenticated user
- **THEN** the sidebar navigation includes a "Posts" menu item
- **AND** clicking "Posts" navigates to the posts list view
- **AND** the navigation ordering is logical (e.g., Users, Posts)

### Requirement: Posts Data Provider Compatibility

The system SHALL ensure posts operations work with the existing GraphQL data provider.

#### Scenario: Data provider handles posts queries
- **WHEN** the posts list component requests data
- **THEN** the data provider executes the GetPosts GraphQL query
- **AND** the response is transformed to React Admin's expected format
- **AND** pagination and sorting parameters are passed correctly

#### Scenario: Data provider handles posts mutations
- **WHEN** a post is created, updated, or deleted
- **THEN** the data provider executes the appropriate GraphQL mutation
- **AND** the mutation variables are formatted correctly (CreatePostInput, UpdatePostInput)
- **AND** optimistic updates and cache invalidation work as expected

#### Scenario: Error handling for posts operations
- **WHEN** a posts GraphQL operation fails
- **THEN** the error is caught by the data provider
- **AND** a user-friendly error notification is displayed
- **AND** the admin UI remains in a consistent state

### Requirement: Posts Build and Type Check

The system SHALL ensure posts implementation passes build and type checks.

#### Scenario: TypeScript type check passes
- **WHEN** the command `pnpm --filter @cok/admin type-check` is run
- **THEN** the type check completes without errors
- **AND** all posts components have correct types
- **AND** GraphQL operations use generated types correctly

#### Scenario: Production build includes posts
- **WHEN** the command `pnpm --filter @cok/admin build` is run
- **THEN** the build completes successfully
- **AND** posts components are included in the build output
- **AND** the build bundle size is reasonable

#### Scenario: Development mode works with posts
- **WHEN** the admin dev server runs with `pnpm --filter @cok/admin dev`
- **THEN** the posts resource is accessible and functional
- **AND** hot module replacement works for posts components
- **AND** GraphQL codegen regenerates types when posts operations change
