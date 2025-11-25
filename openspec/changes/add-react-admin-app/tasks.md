# Implementation Tasks

## 1. Project Setup
- [x] 1.1 Create `apps/admin` directory structure
- [x] 1.2 Initialize package.json with React Admin dependencies
- [x] 1.3 Configure Vite for development and production builds
- [x] 1.4 Add TypeScript configuration (tsconfig.json)
- [x] 1.5 Update root package.json with admin convenience scripts
- [x] 1.6 Update pnpm workspace configuration
- [x] 1.7 Install dependencies: `pnpm install`

## 2. Core Application Setup
- [x] 2.1 Create main entry point (`src/main.tsx`)
- [x] 2.2 Set up React Admin `<Admin>` component
- [x] 2.3 Configure Material-UI theme (optional customization)
- [x] 2.4 Add HTML template (`index.html`)
- [x] 2.5 Configure environment variables for API endpoint
- [x] 2.6 Verify dev server starts: `pnpm --filter admin dev`

## 3. GraphQL Client Integration
- [x] 3.1 Install GraphQL client library (e.g., graphql-request or urql)
- [x] 3.2 Create GraphQL client configuration (`src/graphql/client.ts`)
- [x] 3.3 Define GraphQL queries for user resource (`src/graphql/queries/users.ts`)
- [x] 3.4 Define GraphQL mutations for user resource (`src/graphql/mutations/users.ts`)
- [x] 3.5 Test queries against running API endpoint

## 4. Custom Data Provider
- [x] 4.1 Create data provider structure (`src/dataProvider/index.ts`)
- [x] 4.2 Implement `getList` method with pagination and sorting
- [x] 4.3 Implement `getOne` method
- [x] 4.4 Implement `getMany` method
- [x] 4.5 Implement `getManyReference` method (if needed)
- [x] 4.6 Implement `create` method
- [x] 4.7 Implement `update` method
- [x] 4.8 Implement `updateMany` method (if needed)
- [x] 4.9 Implement `delete` method
- [x] 4.10 Implement `deleteMany` method (if needed)
- [x] 4.11 Add error handling for GraphQL errors
- [x] 4.12 Add response transformation logic
- [x] 4.13 Test data provider with mock data or real API

## 5. Authentication Implementation
- [x] 5.1 Create auth provider structure (`src/authProvider/index.ts`)
- [x] 5.2 Implement `login` method with GraphQL mutation
- [x] 5.3 Implement `logout` method
- [x] 5.4 Implement `checkAuth` method
- [x] 5.5 Implement `checkError` method (handle 401 responses)
- [x] 5.6 Implement `getPermissions` method (if using role-based access)
- [x] 5.7 Implement `getIdentity` method
- [x] 5.8 Add token storage logic (localStorage)
- [x] 5.9 Configure HTTP headers to include auth token
- [x] 5.10 Test login/logout flow

## 6. Login Page
- [x] 6.1 Create custom login page component (`src/pages/Login.tsx`)
- [x] 6.2 Add username and password form fields
- [x] 6.3 Add form validation
- [x] 6.4 Style login page with Material-UI
- [x] 6.5 Add error message display
- [x] 6.6 Test login page UI and functionality

## 7. User Resource Implementation
- [x] 7.1 Create user resource list view (`src/resources/users/UserList.tsx`)
- [x] 7.2 Add Datagrid with columns: id, username, email, role, createdAt
- [x] 7.3 Add pagination, sorting, and filtering
- [x] 7.4 Create user detail/show view (`src/resources/users/UserShow.tsx`)
- [x] 7.5 Create user edit form (`src/resources/users/UserEdit.tsx`)
- [x] 7.6 Add form validation for edit
- [x] 7.7 Create user creation form (`src/resources/users/UserCreate.tsx`)
- [x] 7.8 Add form validation for create
- [x] 7.9 Register user resource in `<Admin>` component
- [x] 7.10 Test CRUD operations for users

## 8. API Backend Additions (if needed)
- [x] 8.1 Review existing GraphQL schema for user queries/mutations
- [x] 8.2 Add missing user queries to GraphQL schema (e.g., list users)
- [x] 8.3 Add missing user mutations to GraphQL schema (e.g., create, update, delete)
- [x] 8.4 Implement user resolvers in API backend
- [x] 8.5 Add authentication/authorization logic in API
- [x] 8.6 Test API endpoints with GraphQL playground
- [x] 8.7 Export updated schema.graphql

## 9. Testing and Validation
- [x] 9.1 Test all CRUD operations for users
- [x] 9.2 Test authentication flow (login, logout, session expiry)
- [x] 9.3 Test error handling (network errors, validation errors)
- [x] 9.4 Test responsive layout on mobile and desktop
- [x] 9.5 Verify TypeScript type checking passes
- [x] 9.6 Test production build: `pnpm --filter admin build`
- [x] 9.7 Verify production build can be served

## 10. Documentation
- [x] 10.1 Add README.md to `apps/admin` with setup instructions
- [x] 10.2 Document environment variables
- [x] 10.3 Document how to add new resources
- [x] 10.4 Update root README.md with admin app information
- [x] 10.5 Document authentication setup for deployment

## 11. Optional Enhancements (defer to follow-up changes)
- [ ] 11.1 Add user role-based permissions
- [ ] 11.2 Add user avatar upload
- [ ] 11.3 Add bulk user actions
- [ ] 11.4 Add advanced filtering and search
- [ ] 11.5 Add custom dashboard widgets
- [ ] 11.6 Add dark mode toggle
