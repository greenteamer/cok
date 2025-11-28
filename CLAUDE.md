<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 📚 Documentation Navigation (READ THIS FIRST)

**CRITICAL:** This project has extensive documentation (~4,700 lines). You MUST follow this navigation strategy to minimize context usage:

### Mandatory Reading Order

1. **ALWAYS start with:** `docs/INDEX.md` - Find the exact line ranges you need
2. **For "Why?" questions:** `docs/adr/DECISIONS.md` - Get 1-line answers before reading full ADRs
3. **Read TL;DR first:** Every major doc has a TL;DR section at the top - read it before loading full sections
4. **Use line ranges:** Load ONLY the specific sections you need (e.g., DATABASE.md:L107-229, not entire file)

### Quick Navigation Examples

```
❌ DON'T: Load entire ARCHITECTURE.md (815 lines) to answer "What's our stack?"
✅ DO: Read ARCHITECTURE.md:L8-24 (TL;DR) or L130-145 (tech stack table)

❌ DON'T: Read all docs to find "How to run dev server?"
✅ DO: Check docs/INDEX.md → points to DEVELOPMENT.md:L99-150

❌ DON'T: Load all ADRs to understand "Why SQLite?"
✅ DO: Read docs/adr/DECISIONS.md (1 line) → then adr/004 if deep context needed
```

### Documentation Structure

- **docs/INDEX.md** ← 🎯 Start here (navigation hub with line numbers)
- **docs/adr/DECISIONS.md** ← Quick decision summaries
- **All major docs have TL;DR sections** ← Read these first

**Goal:** Use 60-80% less context while maintaining information access.

**See full navigation guide:** Lines 120-203 below

---

## 📝 Documentation Updates (IMPORTANT)

When you modify documentation, you MUST keep the optimization system in sync:

### Required Updates After Doc Changes

**If you modify a major doc (ARCHITECTURE.md, DATABASE.md, etc.):**

1. ✅ **Update TL;DR section** if content materially changes
2. ✅ **Verify line number references** in docs/INDEX.md still point to correct sections
3. ✅ **Update "Last Updated" date** in the doc header
4. ✅ **Check if examples in CLAUDE.md** need line number updates

**If you add/modify an ADR:**

1. ✅ **Update docs/adr/DECISIONS.md** with new summary
2. ✅ **Update docs/adr/README.md** index table
3. ✅ **Update docs/INDEX.md** quick reference table if decision is fundamental

**If you add new major documentation:**

1. ✅ **Add TL;DR section** at the top (see existing docs for format)
2. ✅ **Add entry to docs/INDEX.md** with line ranges
3. ✅ **Update CLAUDE.md** if it's a new category

### TL;DR Format Template

```markdown
## TL;DR (AI Quick Reference)

**What:** [1-sentence description]
**Key Concepts:** [Important patterns/technologies]
**Location:** [File paths if applicable]

**Quick Links:**
- Section 1: L[start]-[end]
- Section 2: L[start]-[end]

**Related:** [Links to related docs]

**See Full Doc:** Details start at line [N]

---
```

### When Line Numbers Shift

After significant edits, check and update:
- `docs/INDEX.md` - All line number references
- `CLAUDE.md` - Examples that use line numbers
- Doc TL;DR sections - "See Full Doc" line numbers

### Documentation Maintenance Checklist

```
□ TL;DR section updated (if content changed)
□ Line numbers verified in INDEX.md
□ Last Updated date changed
□ DECISIONS.md updated (if ADR added/changed)
□ Related docs cross-references still valid
```

**Goal:** Keep the optimization system accurate so future Claude sessions benefit from it.

---

## Package Manager

This monorepo uses **pnpm@10.22.0** as the package manager. All package management commands should use `pnpm` instead of `npm` or `yarn`.

## Development Commands

### Building ReScript Code

- `pnpm res:build` - Build all ReScript packages in the monorepo
- `pnpm build` - Alias for `pnpm res:build`
- `pnpm dev` - Watch mode for all ReScript packages (rebuilds on file changes)
- `pnpm clean` - Clean all ReScript build artifacts

### Package-Specific Commands

When working in individual packages (e.g., `packages/core`):
- `pnpm res:build` - Build the current package
- `pnpm res:dev` - Watch mode for the current package
- `pnpm res:clean` - Clean build artifacts for the current package

## Architecture

This is a pnpm-based monorepo using ReScript v12.0.0 for type-safe functional programming.

### Directory Structure

```
monorepo/
├── packages/
│   ├── core/          # @cok/core - Core library package
│   └── auth/          # @cok/auth - Authentication package
│       ├── src/       # ReScript source files (.res)
│       ├── rescript.json  # ReScript build configuration
│       └── package.json
├── apps/              # Application projects
│   ├── api/           # GraphQL API server
│   └── admin/         # Admin dashboard
├── pnpm-workspace.yaml
└── package.json
```

### ReScript Configuration

Each ReScript package contains a `rescript.json` configuration with:
- **Module system**: ESM (`esmodule`) with in-source compilation
- **Output**: `.res.js` files generated alongside source files
- **Standard library**: Built-in Stdlib (no external dependency needed)
- **Runtime**: Uses `@rescript/runtime` (automatically included with rescript@12.0.0)

### Build System

ReScript v12 includes a new intelligent build system that:
- Automatically tracks dependencies and triggers incremental rebuilds
- Supports monorepo setups with proper cross-package dependency detection
- Generates ESM modules (`.res.js` files) in-source for direct Node.js consumption
- Uses file watchers in development mode (`-w` flag) for automatic recompilation
- Includes built-in standard library (no `@rescript/core` dependency needed)

### Adding New ReScript Packages

When creating a new ReScript package:
1. Create directory structure in `packages/`
2. Add `package.json` with `rescript@12.0.0` as a **dependency** (not devDependency)
   - This ensures `@rescript/runtime` is available at runtime for compiled `.res.js` files
3. Create `rescript.json` with appropriate configuration
4. Ensure workspace is aware of the new package via `pnpm-workspace.yaml`
5. Run `pnpm install` at the root to link dependencies

**Important:** ReScript v12.0.0 includes the standard library built-in. Do not add `@rescript/core` as a dependency - use the built-in `Stdlib` modules instead (e.g., `Option`, `Dict`, `Array`).

## Documentation Navigation Strategy

**IMPORTANT:** This project has extensive documentation (~4,700 lines). To minimize context usage and maximize efficiency, follow this navigation strategy:

### Always Start Here
1. **First stop:** `docs/INDEX.md` - Main navigation hub with task-based quick links
2. **Quick decisions:** `docs/adr/DECISIONS.md` - One-line summaries of all architectural decisions
3. **Task-specific:** Use line number references to read only relevant sections

### Documentation Structure

```
docs/
├── INDEX.md                    ← 🎯 START HERE (AI navigation guide)
├── adr/
│   ├── DECISIONS.md            ← Quick decision summary
│   └── README.md               ← Full ADR index
├── ARCHITECTURE.md             ← System design (has TL;DR)
├── DATABASE.md                 ← Database design (has TL;DR)
├── DEVELOPMENT.md              ← Dev workflow (has TL;DR)
├── GRAPHQL_SCHEMA.md          ← GraphQL design (has TL;DR)
├── PACKAGES.md                 ← Package reference
└── ROADMAP.md                  ← Project timeline
```

### Efficient Reading Pattern

**❌ Don't:** Load entire docs (wastes context)
**✅ Do:** Use INDEX.md line references to read specific sections

**Examples:**

```
Q: "How do I run the dev server?"
→ Read DEVELOPMENT.md:L99-150 (not all 904 lines)

Q: "Why did we choose SQLite?"
→ Read adr/DECISIONS.md (1-line answer)
→ Optional: Read adr/004-sqlite-database.md (full context if needed)

Q: "What's the database schema?"
→ Read DATABASE.md:L107-229 (table definitions only)

Q: "How do I add a GraphQL type?"
→ Read GRAPHQL_SCHEMA.md:L8-28 (TL;DR section)
→ Read apps/api/src/schema/types/User.ts (example)
```

### TL;DR Sections

Every major doc has a **TL;DR (AI Quick Reference)** section at the top with:
- What the doc covers (1-2 sentences)
- Key technologies/patterns
- Quick links to specific sections (line numbers)
- Related docs

**Always read the TL;DR first** before loading full sections.

### Decision Context

For "Why?" questions:
1. Check `docs/adr/DECISIONS.md` (quick summary table)
2. If more context needed, read the specific ADR
3. ADRs include: Context, Decision, Alternatives, Consequences

### Common Navigation Patterns

| Task | Start With | Then Read |
|------|------------|-----------|
| Setup project | DEVELOPMENT.md:L53-97 | - |
| Add GraphQL type | GRAPHQL_SCHEMA.md:L8-28 | Example in apps/api/src/schema/types/ |
| Database change | DATABASE.md:L336-454 | Migration examples |
| Understand architecture | ARCHITECTURE.md:L8-24 | Specific sections as needed |
| Find a decision | adr/DECISIONS.md | Specific ADR if needed |

### Context Optimization Tips

1. **Use line ranges:** INDEX.md provides line numbers for every topic
2. **Read TL;DR first:** Every major doc has one at the top
3. **Lazy load details:** Start with summaries, go deeper only if needed
4. **Cross-reference efficiently:** Use INDEX.md to find related topics
5. **Target your reading:** "Database migrations" → DATABASE.md:L336-454, not full file

**Goal:** Reduce context usage by 60-80% for common questions while maintaining access to deep information when needed.
