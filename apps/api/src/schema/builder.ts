import SchemaBuilder from '@pothos/core';
import RelayPlugin from '@pothos/plugin-relay';

// Create Pothos schema builder with Relay plugin
export const builder = new SchemaBuilder({
  plugins: [RelayPlugin],
});
