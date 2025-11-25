# database-foundation Specification

## Purpose
TBD - created by archiving change setup-graphql-api-foundation. Update Purpose after archive.
## Requirements
### Requirement: SQLite Database Initialization

The system SHALL initialize a SQLite database using better-sqlite3 with proper configuration for production use.

#### Scenario: Database file creation
- **WHEN** the API server starts for the first time
- **THEN** a SQLite database file is created at `apps/api/data/database.db`
- **AND** the database file is readable and writable

#### Scenario: Database connection
- **WHEN** the application initializes the database
- **THEN** a connection is established using better-sqlite3
- **AND** the connection is available for queries

### Requirement: Write-Ahead Logging Mode

The system SHALL configure the SQLite database to use WAL (Write-Ahead Logging) mode for better concurrent access.

#### Scenario: WAL mode enabled
- **WHEN** the database connection is initialized
- **THEN** the pragma `PRAGMA journal_mode = WAL` is executed
- **AND** the database operates in WAL mode

### Requirement: Performance Optimization

The system SHALL configure SQLite with optimized pragmas for performance based on the project's read-heavy workload.

#### Scenario: Pragmas applied
- **WHEN** the database connection is initialized
- **THEN** the following pragmas are applied:
  - `PRAGMA synchronous = NORMAL`
  - `PRAGMA cache_size = -64000` (64MB cache)
  - `PRAGMA temp_store = MEMORY`
- **AND** queries benefit from the optimized configuration

### Requirement: Database Module

The system SHALL provide a database module that exports a configured SQLite connection for use throughout the application.

#### Scenario: Database module import
- **WHEN** another module imports the database module
- **THEN** it receives a configured better-sqlite3 database instance
- **AND** the instance is ready for immediate use

#### Scenario: Synchronous API
- **WHEN** a query is executed on the database
- **THEN** the operation completes synchronously (no promises or callbacks)
- **AND** results are returned directly

