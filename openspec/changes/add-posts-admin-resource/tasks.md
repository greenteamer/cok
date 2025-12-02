# Tasks: Add Posts Admin Resource

**Change ID:** add-posts-admin-resource

## Task List

### 1. Create GraphQL query operations for posts
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Define type-safe GraphQL queries for fetching posts data
**Acceptance:**
- Create `apps/admin/src/graphql/queries/posts.ts`
- Define GetPosts query with limit, offset, sort, filters parameters
- Define GetPostsCount query for pagination
- Define GetPost query with id parameter
- Include all necessary fields: id, title, slug, content, excerpt, status, publishedAt, author (with username), tags, metadata fields, timestamps
- Export both legacy gql strings and typed document nodes
**Dependencies:** None
**Validation:** File exists with all queries defined

---

### 2. Create GraphQL mutation operations for posts
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Define type-safe GraphQL mutations for posts CRUD operations
**Acceptance:**
- Create `apps/admin/src/graphql/mutations/posts.ts`
- Define CreatePost mutation with CreatePostInput parameter
- Define UpdatePost mutation with id and UpdatePostInput parameters
- Define DeletePost mutation with id parameter
- All mutations request full post object in response
- Export both legacy gql strings and typed document nodes
**Dependencies:** Task 1 (for consistency)
**Validation:** File exists with all mutations defined

---

### 3. Generate TypeScript types for posts operations
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Run GraphQL Code Generator to create type-safe operation types
**Acceptance:**
- Run `pnpm --filter @cok/admin codegen` or trigger through dev server
- Verify `apps/admin/src/generated/graphql.ts` includes posts types
- Verify exported document nodes: GetPostsDocument, GetPostsCountDocument, GetPostDocument, CreatePostDocument, UpdatePostDocument, DeletePostDocument
- Verify input types: CreatePostInput, UpdatePostInput, PostFilters
- Verify Post type includes all fields
**Dependencies:** Tasks 1, 2
**Validation:** Generated types exist and compile without errors

---

### 4. Create PostList component
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Implement paginated list view for posts
**Acceptance:**
- Create `apps/admin/src/resources/posts/PostList.tsx`
- Use React Admin List and Datagrid components
- Display columns: id, title, slug, status, author username, publishedAt, createdAt, updatedAt
- Include EditButton and DeleteButton for each row
- Support sorting by columns
- Support filtering by status (add filter component)
- Use Material-UI components for consistency
**Dependencies:** Tasks 1, 3
**Validation:** Component renders list with all columns and actions

---

### 5. Create PostShow component
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Implement detail view for displaying full post information
**Acceptance:**
- Create `apps/admin/src/resources/posts/PostShow.tsx`
- Use React Admin Show and SimpleShowLayout components
- Display all post fields: title, slug, content, excerpt, status, publishedAt, author info, tags, metadata, timestamps
- Show author as a reference field with username and email
- Format tags as an array display
- Include edit and delete actions
**Dependencies:** Tasks 1, 3
**Validation:** Component displays all post fields correctly

---

### 6. Create PostCreate component
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Implement creation form for adding new posts
**Acceptance:**
- Create `apps/admin/src/resources/posts/PostCreate.tsx`
- Use React Admin Create and SimpleForm components
- Include input fields: title (required), slug (required), content (required, multiline), excerpt, status (SelectInput), publishedAt (DateTimeInput), metaTitle, metaDescription, metaKeywords, ogImageUrl, tags (ArrayInput)
- Validate required fields
- Set authorId programmatically from authenticated user context
- Handle successful creation with redirect
**Dependencies:** Tasks 2, 3
**Validation:** Form validates inputs and creates posts successfully

---

### 7. Create PostEdit component
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Implement edit form for updating existing posts
**Acceptance:**
- Create `apps/admin/src/resources/posts/PostEdit.tsx`
- Use React Admin Edit and SimpleForm components
- Include same fields as create form, pre-filled with current data
- Show author as read-only or disabled field
- Validate required fields
- Handle partial updates (only modified fields)
- Handle successful update with redirect
**Dependencies:** Tasks 2, 3
**Validation:** Form pre-fills data and updates posts successfully

---

### 8. Create posts resource index
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Create barrel export for posts components
**Acceptance:**
- Create `apps/admin/src/resources/posts/index.ts`
- Export PostList, PostShow, PostEdit, PostCreate
- Follow same pattern as users resource index
**Dependencies:** Tasks 4, 5, 6, 7
**Validation:** All components can be imported from index

---

### 9. Register posts resource in App.tsx
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Integrate posts resource into main admin application
**Acceptance:**
- Open `apps/admin/src/App.tsx`
- Import posts components from `./resources/posts`
- Add Resource component with name="posts", list={PostList}, show={PostShow}, edit={PostEdit}, create={PostCreate}
- Place posts resource after users resource
- Verify app renders without errors
**Dependencies:** Task 8
**Validation:** Posts resource appears in navigation and is accessible

---

### 10. Test posts CRUD operations in development
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Manually verify all posts operations work correctly
**Acceptance:**
- Start admin dev server: `pnpm --filter @cok/admin dev`
- Start API server: `pnpm --filter @cok/api dev`
- Navigate to posts list - verify posts display
- Create a new post - verify it appears in list
- View post details - verify all fields display
- Edit a post - verify changes save
- Delete a post - verify it's removed
- Test filtering by status
- Test sorting by different columns
- Verify error handling for invalid inputs
**Dependencies:** Tasks 1-9
**Validation:** All CRUD operations work as expected

---

### 11. Run type check
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Ensure TypeScript compilation passes
**Acceptance:**
- Run `pnpm --filter @cok/admin type-check`
- Fix any type errors
- Ensure all posts components use generated types correctly
**Dependencies:** Tasks 1-9
**Validation:** Type check passes with no errors

---

### 12. Run production build
**Status:** Pending
**Capability:** admin-posts-management
**Description:** Verify admin app builds successfully for production
**Acceptance:**
- Run `pnpm --filter @cok/admin build`
- Verify build completes without errors
- Verify posts components are included in bundle
- Check bundle size is reasonable
**Dependencies:** Task 11
**Validation:** Build succeeds and generates dist files

---

## Task Sequencing

**Critical Path:**
1. Tasks 1, 2 (GraphQL operations) - can run in parallel
2. Task 3 (type generation) - requires 1, 2
3. Tasks 4, 5, 6, 7 (components) - can run in parallel after 3
4. Task 8 (index) - requires 4, 5, 6, 7
5. Task 9 (registration) - requires 8
6. Task 10 (manual testing) - requires 9
7. Tasks 11, 12 (validation) - sequential after 10

**Parallelization Opportunities:**
- Tasks 1 and 2 can be done concurrently
- Tasks 4, 5, 6, 7 can be done concurrently after task 3

**Total Estimated Tasks:** 12
**User-Visible Milestones:**
- After Task 9: Posts resource visible in admin UI
- After Task 10: All CRUD operations functional
- After Task 12: Production-ready implementation
