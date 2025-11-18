import express, { type Express } from 'express';
import { createYoga } from 'graphql-yoga';
import { schema } from './schema/index.js';

const app: Express = express();

// Create GraphQL Yoga instance
const yoga = createYoga({
  schema,
  // Enable GraphQL playground in development mode
  graphiql: process.env.NODE_ENV !== 'production',
  // Logging options
  logging: {
    debug: (...args) => console.debug('[GraphQL Debug]', ...args),
    info: (...args) => console.info('[GraphQL Info]', ...args),
    warn: (...args) => console.warn('[GraphQL Warning]', ...args),
    error: (...args) => console.error('[GraphQL Error]', ...args),
  },
});

// Mount GraphQL Yoga at /graphql
app.use('/graphql', yoga);

// Error handling middleware
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

export { app };
