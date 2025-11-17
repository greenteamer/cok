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

This is a pnpm-based monorepo using ReScript v12.0.0-rc.4 for type-safe functional programming.

### Directory Structure

```
monorepo/
├── packages/
│   └── core/          # @coreofkeen/core - Core library package
│       ├── src/       # ReScript source files (.res)
│       ├── rescript.json  # ReScript build configuration
│       └── package.json
├── apps/              # Future application projects
├── pnpm-workspace.yaml
└── package.json
```

### ReScript Configuration

Each ReScript package contains a `rescript.json` configuration with:
- **Module system**: ESM (`esmodule`) with in-source compilation
- **Output**: `.res.js` files generated alongside source files
- **Dependencies**: Uses `@rescript/core` (v1.6.1) standard library
- **Auto-open**: `RescriptCore` is opened by default in all modules

### Build System

ReScript v12 includes a new intelligent build system that:
- Automatically tracks dependencies and triggers incremental rebuilds
- Supports monorepo setups with proper cross-package dependency detection
- Generates ESM modules (`.res.js` files) in-source for direct Node.js consumption
- Uses file watchers in development mode (`-w` flag) for automatic recompilation

### Adding New ReScript Packages

When creating a new ReScript package:
1. Create directory structure in `packages/`
2. Add `package.json` with ReScript v12.0.0-rc.4 as devDependency
3. Create `rescript.json` with appropriate configuration
4. Ensure workspace is aware of the new package via `pnpm-workspace.yaml`
5. Run `pnpm install` at the root to link dependencies
