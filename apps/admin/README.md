# CoreOfKeen Admin Panel

A React Admin-based administration panel for managing CoreOfKeen content and users.

## Features

- User management (CRUD operations)
- GraphQL API integration
- Authentication with token-based auth
- Material-UI styling
- Independent deployment from web client

## Tech Stack

- **Framework**: React Admin v5
- **Build Tool**: Vite
- **UI Library**: Material-UI (MUI)
- **GraphQL Client**: graphql-request
- **Language**: TypeScript

## Prerequisites

- Node.js >= 18
- pnpm >= 10.22.0
- Running GraphQL API (apps/api)

## Environment Variables

Create a `.env` file in the admin directory (copy from `.env.example`):

```env
VITE_API_URL=http://localhost:4000/graphql
```

## Development

### From Monorepo Root

```bash
# Start the admin app
pnpm admin:dev

# Build the admin app
pnpm admin:build
```

### From Admin Directory

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Type check
pnpm type-check
```

The admin panel will be available at http://localhost:3001/

## Project Structure

```
apps/admin/
├── src/
│   ├── main.tsx                # Entry point
│   ├── App.tsx                 # Main Admin component
│   ├── authProvider/
│   │   └── index.ts            # Authentication logic
│   ├── dataProvider/
│   │   └── index.ts            # React Admin data provider
│   ├── graphql/
│   │   ├── client.ts           # GraphQL client config
│   │   ├── queries/
│   │   │   └── users.ts        # User queries
│   │   └── mutations/
│   │       └── users.ts        # User mutations
│   ├── resources/
│   │   └── users/              # User resource components
│   │       ├── UserList.tsx
│   │       ├── UserShow.tsx
│   │       ├── UserEdit.tsx
│   │       └── UserCreate.tsx
│   ├── pages/
│   │   └── Login.tsx           # Login page
│   └── theme.ts                # MUI theme customization
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Authentication

The admin panel uses token-based authentication:

1. User submits credentials on login page
2. `loginAdmin` GraphQL mutation validates credentials
3. Server returns JWT token
4. Token is stored in localStorage
5. Token is included in all subsequent GraphQL requests via Authorization header

### Default Admin User

During development, an admin user can be created using:

```bash
pnpm tsx scripts/create-admin.ts <username> <email> <password>
```

Example:
```bash
pnpm tsx scripts/create-admin.ts admin admin@coreofkeen.com password123
```

## Data Provider

The custom data provider translates React Admin conventions to GraphQL:

- `getList` → `users` query with pagination and sorting
- `getOne` → `user` query
- `create` → `createUser` mutation
- `update` → `updateUser` mutation
- `delete` → `deleteUser` mutation

## Adding New Resources

To add a new resource (e.g., Posts):

1. Create GraphQL queries and mutations in `src/graphql/queries/` and `src/graphql/mutations/`
2. Implement data provider methods for the resource in `src/dataProvider/index.ts`
3. Create resource components in `src/resources/<resource-name>/`
4. Register the resource in `src/App.tsx`:

```tsx
<Resource
  name="posts"
  list={PostList}
  show={PostShow}
  edit={PostEdit}
  create={PostCreate}
/>
```

## GraphQL API Requirements

The admin app expects the following GraphQL operations:

### Queries

```graphql
# Get list of users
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

# Get total count of users
query GetUsersCount {
  usersCount
}

# Get single user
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
```

### Mutations

```graphql
# Login as admin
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

# Create user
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

# Update user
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

# Delete user
mutation DeleteUser($id: ID!) {
  deleteUser(id: $id) {
    id
    success
  }
}
```

## Deployment

### Building for Production

```bash
pnpm build
```

This creates an optimized production build in the `dist/` directory.

### Deploying

The admin panel is a static Single Page Application (SPA) that can be deployed to:

- **Static hosting**: Netlify, Vercel, AWS S3 + CloudFront
- **Server deployment**: Nginx, Apache
- **Container**: Docker with nginx

Example nginx configuration:

```nginx
server {
  listen 80;
  server_name admin.coreofkeen.com;

  root /var/www/admin/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

## Security Considerations

- Admin app should be deployed on a separate subdomain (e.g., admin.coreofkeen.com)
- HTTPS required in production
- Tokens stored in localStorage (consider httpOnly cookies for enhanced security)
- Access restricted to authenticated admin users only
- API should validate auth token on every request

## Troubleshooting

### Cannot connect to GraphQL API

- Ensure the API is running on the port specified in VITE_API_URL
- Check for CORS configuration in the API
- Verify the API endpoint is accessible

### Login fails with "Invalid credentials"

- Verify the admin user exists in the database with role='ADMIN'
- Check password hash is correct
- Review API logs for authentication errors

### Build fails

- Clear node_modules and reinstall: `pnpm install`
- Check TypeScript errors: `pnpm type-check`
- Verify all dependencies are installed

## Related Documentation

- [React Admin Documentation](https://marmelab.com/react-admin/)
- [Material-UI Documentation](https://mui.com/)
- [Vite Documentation](https://vitejs.dev/)
- GraphQL API: `apps/api/README.md`

## License

ISC
