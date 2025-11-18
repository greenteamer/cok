import { db } from './db/database.js';
import { app } from './server.js';

const PORT = process.env.PORT || 4000;

// Start the server
const server = app.listen(PORT, () => {
  console.log('');
  console.log('🚀 GraphQL API Server started');
  console.log(`📍 GraphQL endpoint: http://localhost:${PORT}/graphql`);
  console.log(`🎮 GraphQL playground: ${process.env.NODE_ENV !== 'production' ? 'enabled' : 'disabled'}`);
  console.log('');
});

// Graceful shutdown handling
const shutdown = () => {
  console.log('\n⏳ Shutting down gracefully...');

  server.close(() => {
    console.log('✅ HTTP server closed');

    // Close database connection
    db.close();
    console.log('✅ Database connection closed');

    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('⚠️  Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
