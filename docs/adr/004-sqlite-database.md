# ADR-004: SQLite as Primary Database

**Status:** ✅ Accepted
**Date:** 2025-11-17
**Deciders:** Architecture Team

## Context

We need to choose a database for Core of Keen that will store:
- Users and authentication data
- Blog posts and content
- Resume data
- Session information

### Requirements

1. **Simple Setup:** Zero-config, works locally and in production
2. **Sufficient Performance:** Handle expected load (< 1000 users initially)
3. **ACID Compliance:** Reliable transactions
4. **Easy Development:** Fast iteration, easy to reset/seed
5. **Cost-Effective:** Minimal hosting costs for early stages
6. **Migration Path:** Can migrate to PostgreSQL if needed

### Project Context

- Personal portfolio/blog site
- Admin panel for content management
- Expected traffic: Low to medium (< 10k requests/day initially)
- Write operations: Infrequent (few posts per week, user auth)
- Read operations: Frequent (public posts, resume views)
- Timeline: React Native app in 3 months

## Decision

**We will use SQLite 3 (via better-sqlite3) as our primary database for Phase 1-3.**

### Why SQLite?

1. **Zero Configuration**
   ```rescript
   // Open database - that's it!
   let db = Database.open("./data/database.db")
   ```
   - No server to install
   - No connection pooling to configure
   - Single file database

2. **Perfect for Development**
   - Fast iteration
   - Easy to reset (`rm database.db`)
   - Easy to seed with test data
   - Can commit seed data to git (for tests)

3. **Production-Ready**
   - Used by:
     - iOS (Core Data)
     - Android (Room)
     - Browsers (IndexedDB uses SQLite)
     - Countless production apps
   - Billions of active deployments

4. **Excellent Performance for Our Use Case**
   - Faster than PostgreSQL for:
     - Small databases (< 1GB)
     - Read-heavy workloads (our case)
     - Single-server deployments
   - better-sqlite3 is fastest Node.js SQLite library

5. **ACID Compliant**
   - Reliable transactions
   - Data integrity guaranteed
   - Crash-safe

6. **Simple Backups**
   ```bash
   # Backup is just copying a file
   cp data/database.db backups/database-$(date +%Y%m%d).db
   ```

7. **Easy Migration to PostgreSQL**
   - Similar SQL syntax
   - Can export schema and data
   - Application code easily adaptable

8. **Cost-Effective**
   - No database server costs
   - No separate database hosting
   - Runs on same server as API

## Alternatives Considered

### Alternative 1: PostgreSQL

**Pros:**
- Industry standard
- Advanced features (full-text search, JSON queries, etc.)
- Better for concurrent writes
- Horizontal scaling possible

**Cons:**
- ❌ Requires separate server
- ❌ More complex setup
- ❌ Higher hosting costs ($15-50/month for managed)
- ❌ Connection pooling complexity
- ❌ Overkill for current scale
- ❌ Slower for small databases

**Verdict:** ❌ Premature optimization, can migrate later

### Alternative 2: MongoDB

**Pros:**
- Schema flexibility
- Good for document-style data
- Popular

**Cons:**
- ❌ No ACID in older versions
- ❌ Requires separate server
- ❌ Less suitable for relational data (users, posts)
- ❌ Larger footprint
- ❌ Harder to query relationally

**Verdict:** ❌ Not a good fit for our data model

### Alternative 3: Supabase/Firebase

**Pros:**
- Backend-as-a-Service
- Authentication built-in
- Real-time features
- Managed hosting

**Cons:**
- ❌ Vendor lock-in
- ❌ Less control
- ❌ Costs can escalate
- ❌ Limited customization
- ❌ Overkill for requirements

**Verdict:** ❌ Too much abstraction, prefer more control

### Alternative 4: MySQL

**Pros:**
- Widely used
- Good performance
- Many hosting options

**Cons:**
- ❌ Requires separate server
- ❌ More complex than SQLite
- ❌ Worse performance for small datasets
- ❌ No advantage over PostgreSQL

**Verdict:** ❌ If we need a server, PostgreSQL is better

## Consequences

### Positive

1. **Instant Development Setup**
   ```bash
   pnpm install
   pnpm build
   # Database is ready! No server setup needed
   ```

2. **Fast Queries**
   ```rescript
   // Sub-millisecond queries
   let posts = db
     ->prepare("SELECT * FROM posts WHERE status = ?")
     ->all(["PUBLISHED"])  // < 1ms
   ```

3. **Simple Deployment**
   - Deploy single binary + database file
   - No separate database server
   - Fewer moving parts

4. **Easy Testing**
   ```rescript
   // Create in-memory database for tests
   let testDb = Database.open(":memory:")
   // Fast, isolated tests
   ```

5. **Excellent better-sqlite3 API**
   ```rescript
   // Synchronous API (no async complexity)
   let user = db
     ->prepare("SELECT * FROM users WHERE id = ?")
     ->get([userId])

   // Transactions
   db->exec("BEGIN")
   // ... operations
   db->exec("COMMIT")
   ```

6. **Full SQL Power**
   - JOINs, subqueries, CTEs
   - Window functions
   - Full-text search (FTS5)
   - JSON support
   - All standard SQL features

7. **Portable**
   - Copy database file = backup
   - Share database for debugging
   - Test with production data locally

### Negative

1. **Concurrent Writes Limited**
   - Single writer at a time
   - Can handle ~50-100 concurrent connections
   - Not suitable for heavy write workloads

   **Mitigation:**
   - Our use case is read-heavy
   - Few writes (posts, auth)
   - Can handle 10k+ requests/day easily
   - Migrate to PostgreSQL if needed

2. **No Built-in Replication**
   - Can't have read replicas
   - Single point of failure

   **Mitigation:**
   - Regular backups
   - Can use Litestream for replication (future)
   - Acceptable for MVP and early growth

3. **File-Based Limitations**
   - Database must be on local filesystem
   - Can't use network storage (NFS, etc.)
   - Containerization requires persistent volumes

   **Mitigation:**
   - Use local volumes in containers
   - Plan migration to PostgreSQL if needed

4. **Scaling Limitations**
   - Can't scale horizontally
   - Single server only

   **Mitigation:**
   - Vertical scaling works up to 10k+ users
   - Can migrate to PostgreSQL for horizontal scaling
   - By that time, migration is justified

5. **Full-Text Search Not as Advanced**
   - FTS5 is good, but not as powerful as PostgreSQL
   - No advanced text search features

   **Mitigation:**
   - FTS5 sufficient for basic search
   - Can use external search (Algolia, etc.) if needed
   - Or migrate to PostgreSQL

### Risks

1. **Hitting Concurrent Write Limits**
   - Risk: High concurrent writes cause bottleneck

   **Mitigation:**
   - Monitor write patterns
   - Use write-ahead logging (WAL) mode
   - Batch writes where possible
   - Migrate to PostgreSQL if needed

2. **Database File Corruption**
   - Risk: File corruption from crashes

   **Mitigation:**
   - Use WAL mode (crash-safe)
   - Regular backups
   - SQLite is extremely robust

3. **Outgrowing SQLite**
   - Risk: Need to migrate to PostgreSQL

   **Mitigation:**
   - Design schema for easy migration
   - Use standard SQL (avoid SQLite-specific features)
   - Keep database layer abstracted
   - Migration is well-documented

## When to Migrate to PostgreSQL

Migrate when you experience:
- ✅ Concurrent write bottlenecks (> 50-100 writes/second)
- ✅ Need for read replicas
- ✅ Database > 10GB
- ✅ Need for advanced full-text search
- ✅ Horizontal scaling required
- ✅ Multiple servers accessing database

**Expected timeline:** Phase 5+ (6+ months from now)

## Migration Path to PostgreSQL

### Schema Design for Migration

```sql
-- Use standard SQL types
CREATE TABLE users (
  id TEXT PRIMARY KEY,              -- Will become UUID
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL          -- Will become TIMESTAMP
);

-- Avoid SQLite-specific features
-- ✅ Use standard SQL
-- ❌ Avoid sqlite_sequence, rowid-specific queries
```

### Migration Steps

1. **Export schema:**
   ```bash
   sqlite3 database.db .schema > schema.sql
   ```

2. **Convert to PostgreSQL:**
   - TEXT → VARCHAR or TEXT
   - TEXT (dates) → TIMESTAMP
   - INTEGER → INTEGER or BIGINT
   - REAL → NUMERIC or DOUBLE PRECISION

3. **Export data:**
   ```bash
   sqlite3 database.db .dump > data.sql
   ```

4. **Import to PostgreSQL:**
   ```bash
   psql -d mydb -f converted_schema.sql
   psql -d mydb -f converted_data.sql
   ```

5. **Update application:**
   - Change connection string
   - Test all queries
   - Deploy

### Abstraction Layer

```rescript
// packages/core/src/Database.res
module type DatabaseInterface = {
  type t
  let query: (t, string, array<'a>) => array<'b>
  let execute: (t, string, array<'a>) => unit
}

module SQLite: DatabaseInterface = {
  // SQLite implementation
}

module PostgreSQL: DatabaseInterface = {
  // PostgreSQL implementation (future)
}
```

## Configuration

### SQLite Settings

```rescript
// apps/api/src/db/Database.res
let db = Database.open("./data/database.db")

// Enable WAL mode (better concurrency)
db->exec("PRAGMA journal_mode = WAL")

// Optimize for performance
db->exec("PRAGMA synchronous = NORMAL")
db->exec("PRAGMA cache_size = -64000")  // 64MB cache
db->exec("PRAGMA temp_store = MEMORY")
```

### Backup Strategy

```bash
# Daily backup cron job
0 2 * * * cp /app/data/database.db /backups/database-$(date +\%Y\%m\%d).db
```

Or use Litestream (future):
```yaml
# litestream.yml
dbs:
  - path: /app/data/database.db
    replicas:
      - url: s3://mybucket/database
```

## Success Criteria

- ✅ Database setup takes < 1 minute
- ✅ Query latency < 10ms (p95)
- ✅ Handles 10k requests/day easily
- ✅ Zero data loss
- ✅ Easy to backup and restore

## Related Decisions

- [ADR-001: GraphQL over REST](./001-graphql-over-rest.md) - SQLite resolves GraphQL queries
- [Database Schema Documentation](../DATABASE.md) - Detailed schema design

## References

- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
- [SQLite Performance Tuning](https://www.sqlite.org/optoverview.html)
- [When to Use SQLite](https://www.sqlite.org/whentouse.html)
- [Litestream (SQLite Replication)](https://litestream.io/)

---

[← Back to ADR Index](./README.md)
