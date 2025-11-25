# Implementation Tasks

## 1. Project Setup
- [ ] 1.1 Create `apps/admin` directory structure
- [ ] 1.2 Initialize package.json with React Admin dependencies
- [ ] 1.3 Configure Vite for development and production builds
- [ ] 1.4 Add TypeScript configuration (tsconfig.json)
- [ ] 1.5 Update root package.json with admin convenience scripts
- [ ] 1.6 Update pnpm workspace configuration
- [ ] 1.7 Install dependencies: `pnpm install`

## 2. Core Application Setup
- [ ] 2.1 Create main entry point (`src/main.tsx`)
- [ ] 2.2 Set up React Admin `<Admin>` component
- [ ] 2.3 Configure Material-UI theme (optional customization)
- [ ] 2.4 Add HTML template (`index.html`)
- [ ] 2.5 Configure environment variables for API endpoint
- [ ] 2.6 Verify dev server starts: `pnpm --filter admin dev`

## 3. GraphQL Client Integration
- [ ] 3.1 Install GraphQL client library (e.g., graphql-request or urql)
- [ ] 3.2 Create GraphQL client configuration (`src/graphql/client.ts`)
- [ ] 3.3 Define GraphQL queries for user resource (`src/graphql/queries/users.ts`)
- [ ] 3.4 Define GraphQL mutations for user resource (`src/graphql/mutations/users.ts`)
- [ ] 3.5 Test queries against running API endpoint

## 4. Custom Data Provider
- [ ] 4.1 Create data provider structure (`src/dataProvider/index.ts`)
- [ ] 4.2 Implement `getList` method with pagination and sorting
- [ ] 4.3 Implement `getOne` method
- [ ] 4.4 Implement `getMany` method
- [ ] 4.5 Implement `getManyReference` method (if needed)
- [ ] 4.6 Implement `create` method
- [ ] 4.7 Implement `update` method
- [ ] 4.8 Implement `updateMany` method (if needed)
- [ ] 4.9 Implement `delete` method
- [ ] 4.10 Implement `deleteMany` method (if needed)
- [ ] 4.11 Add error handling for GraphQL errors
- [ ] 4.12 Add response transformation logic
- [ ] 4.13 Test data provider with mock data or real API

## 5. Authentication Implementation
- [ ] 5.1 Create auth provider structure (`src/authProvider/index.ts`)
- [ ] 5.2 Implement `login` method with GraphQL mutation
- [ ] 5.3 Implement `logout` method
- [ ] 5.4 Implement `checkAuth` method
- [ ] 5.5 Implement `checkError` method (handle 401 responses)
- [ ] 5.6 Implement `getPermissions` method (if using role-based access)
- [ ] 5.7 Implement `getIdentity` method
- [ ] 5.8 Add token storage logic (localStorage)
- [ ] 5.9 Configure HTTP headers to include auth token
- [ ] 5.10 Test login/logout flow

## 6. Login Page
- [ ] 6.1 Create custom login page component (`src/pages/Login.tsx`)
- [ ] 6.2 Add username and password form fields
- [ ] 6.3 Add form validation
- [ ] 6.4 Style login page with Material-UI
- [ ] 6.5 Add error message display
- [ ] 6.6 Test login page UI and functionality

## 7. User Resource Implementation
- [ ] 7.1 Create user resource list view (`src/resources/users/UserList.tsx`)
- [ ] 7.2 Add Datagrid with columns: id, username, email, role, createdAt
- [ ] 7.3 Add pagination, sorting, and filtering
- [ ] 7.4 Create user detail/show view (`src/resources/users/UserShow.tsx`)
- [ ] 7.5 Create user edit form (`src/resources/users/UserEdit.tsx`)
- [ ] 7.6 Add form validation for edit
- [ ] 7.7 Create user creation form (`src/resources/users/UserCreate.tsx`)
- [ ] 7.8 Add form validation for create
- [ ] 7.9 Register user resource in `<Admin>` component
- [ ] 7.10 Test CRUD operations for users

## 8. API Backend Additions (if needed)
- [ ] 8.1 Review existing GraphQL schema for user queries/mutations
- [ ] 8.2 Add missing user queries to GraphQL schema (e.g., list users)
- [ ] 8.3 Add missing user mutations to GraphQL schema (e.g., create, update, delete)
- [ ] 8.4 Implement user resolvers in API backend
- [ ] 8.5 Add authentication/authorization logic in API
- [ ] 8.6 Test API endpoints with GraphQL playground
- [ ] 8.7 Export updated schema.graphql

## 9. Testing and Validation
- [ ] 9.1 Test all CRUD operations for users
- [ ] 9.2 Test authentication flow (login, logout, session expiry)
- [ ] 9.3 Test error handling (network errors, validation errors)
- [ ] 9.4 Test responsive layout on mobile and desktop
- [ ] 9.5 Verify TypeScript type checking passes
- [ ] 9.6 Test production build: `pnpm --filter admin build`
- [ ] 9.7 Verify production build can be served

## 10. Documentation
- [ ] 10.1 Add README.md to `apps/admin` with setup instructions
- [ ] 10.2 Document environment variables
- [ ] 10.3 Document how to add new resources
- [ ] 10.4 Update root README.md with admin app information
- [ ] 10.5 Document authentication setup for deployment

## 11. Optional Enhancements (defer to follow-up changes)
- [ ] 11.1 Add user role-based permissions
- [ ] 11.2 Add user avatar upload
- [ ] 11.3 Add bulk user actions
- [ ] 11.4 Add advanced filtering and search
- [ ] 11.5 Add custom dashboard widgets
- [ ] 11.6 Add dark mode toggle
