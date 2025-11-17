# Architecture Decision Records (ADR)

> Index of all architectural decisions made for Core of Keen

**Last Updated:** 2025-11-17

## What are ADRs?

Architecture Decision Records (ADRs) document significant architectural decisions made during the project. Each ADR captures:

- **Context:** What is the issue we're trying to solve?
- **Decision:** What decision did we make?
- **Consequences:** What are the implications (positive and negative)?
- **Status:** Proposed, Accepted, Deprecated, Superseded

## ADR Format

We follow the format popularized by Michael Nygard:

```markdown
# [Number]. [Title]

**Status:** [Proposed | Accepted | Deprecated | Superseded]
**Date:** YYYY-MM-DD
**Deciders:** [Names or roles]

## Context

What is the issue that we're seeing that is motivating this decision?

## Decision

What is the change that we're proposing and/or doing?

## Consequences

What becomes easier or more difficult to do because of this change?

### Positive

- Good outcome 1
- Good outcome 2

### Negative

- Trade-off 1
- Trade-off 2

### Risks

- Risk 1 and mitigation
```

## Decision Index

| # | Title | Status | Date | Summary |
|---|-------|--------|------|---------|
| [001](./001-graphql-over-rest.md) | GraphQL over REST | ✅ Accepted | 2025-11-17 | Use GraphQL for API instead of REST |
| [002](./002-monorepo-structure.md) | Monorepo Structure | ✅ Accepted | 2025-11-17 | Organize code as pnpm monorepo with packages |
| [003](./003-rescript-relay.md) | ReScript Relay for GraphQL Client | ✅ Accepted | 2025-11-17 | Use rescript-relay as GraphQL client (web/mobile) |
| [004](./004-sqlite-database.md) | SQLite as Primary Database | ✅ Accepted | 2025-11-17 | Use SQLite for data persistence |
| [005](./005-code-first-pothos-schema.md) | Code-First Schema with Pothos | ✅ Accepted | 2025-11-17 | Use Pothos (TypeScript) for GraphQL schema building |
| [006](./006-react-admin-without-rescript.md) | React Admin without ReScript | ✅ Accepted | 2025-11-17 | Use React Admin (JS/TS) for admin panel |

## Status Legend

- **Proposed:** Decision is under consideration
- **Accepted:** Decision has been accepted and is being implemented
- **Deprecated:** Decision is no longer valid but kept for historical context
- **Superseded by [ADR-XXX]:** Decision has been replaced by another ADR

## Creating a New ADR

1. Copy the template below
2. Create a new file: `docs/adr/XXX-title.md` (increment number)
3. Fill in all sections
4. Submit as part of PR
5. Update this index

## ADR Template

```markdown
# [Number]. [Short Title]

**Status:** Proposed
**Date:** YYYY-MM-DD
**Deciders:** [Names or roles]

## Context

[Describe the context and problem statement]

What is the issue we're trying to solve?
What factors are driving this decision?

## Decision

[Describe the decision]

We will [decision].

## Alternatives Considered

### Alternative 1: [Name]

**Pros:**
- Pro 1
- Pro 2

**Cons:**
- Con 1
- Con 2

### Alternative 2: [Name]

**Pros:**
- Pro 1

**Cons:**
- Con 1

## Consequences

### Positive

- Positive consequence 1
- Positive consequence 2

### Negative

- Negative consequence 1
- Negative consequence 2

### Risks

- Risk 1
  - Mitigation: [How we'll handle this risk]

## Related Decisions

- [ADR-XXX: Related Decision](./XXX-related.md)

## References

- [Link to relevant documentation]
- [Link to research/article]
```

## Superseded Decisions

None yet.

## Deprecated Decisions

None yet.

## Decision Timeline

```
2025-11-17: ADR-001 through ADR-006 (Initial architectural decisions)
  - ADR-001: GraphQL over REST
  - ADR-002: Monorepo Structure
  - ADR-003: ReScript Relay (web/mobile clients)
  - ADR-004: SQLite Database
  - ADR-005: Code-First Schema with Pothos (TypeScript)
  - ADR-006: React Admin (JavaScript/TypeScript)
```

## Related Documentation

- [Architecture Guide](../ARCHITECTURE.md) - System architecture
- [Development Guide](../DEVELOPMENT.md) - Development workflow
- [Roadmap](../ROADMAP.md) - Project timeline

---

**Total ADRs:** 6
**Latest ADR:** [006 - React Admin without ReScript](./006-react-admin-without-rescript.md)
