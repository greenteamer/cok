import { builder } from './builder.js';
import { printSchema } from 'graphql';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Import types to register them with the schema
import './types/User.js';
import './types/Post.js';

// Define Query root type with a health check field
builder.queryType({
  fields: (t) => ({
    health: t.string({
      description: 'Health check endpoint',
      resolve: () => 'OK',
    }),
  }),
});

// Define Mutation root type with a placeholder field
// GraphQL requires at least one field in Mutation type
builder.mutationType({
  fields: (t) => ({
    _placeholder: t.string({
      description: 'Placeholder field - mutations will be added in future changes',
      resolve: () => 'This is a placeholder mutation field',
    }),
  }),
});

// Build the GraphQL schema
export const schema = builder.toSchema();

// Export SDL for client code generation (rescript-relay, React Admin)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const schemaPath = join(__dirname, '../../schema.graphql');

try {
  const sdl = printSchema(schema);
  writeFileSync(schemaPath, sdl);
  console.log(`GraphQL schema exported to: ${schemaPath}`);
} catch (error) {
  console.error('Failed to export GraphQL schema:', error);
}
