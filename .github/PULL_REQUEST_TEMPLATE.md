# Pull Request

## Description

<!-- Provide a brief description of the changes in this PR -->

## Type of Change

<!-- Mark the relevant option with an 'x' -->

- [ ] 🐛 Bug fix (non-breaking change which fixes an issue)
- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📝 Documentation update
- [ ] ♻️ Code refactoring (no functional changes)
- [ ] 🎨 Style/formatting changes
- [ ] ⚡ Performance improvement
- [ ] ✅ Test addition or update
- [ ] 🔧 Configuration change
- [ ] 🏗️ Infrastructure/build change

## Related Issues

<!-- Link to related issues, e.g., "Closes #123" or "Relates to #456" -->

- Closes #
- Relates to #

## Changes Made

<!-- Provide a detailed list of changes made in this PR -->

-
-
-

## Affected Areas

<!-- Check all that apply -->

- [ ] `packages/core` - Core utilities
- [ ] `packages/graphql-schema` - GraphQL schema/types
- [ ] `packages/auth` - Authentication
- [ ] `packages/ui` - UI components
- [ ] `packages/graphql-client` - GraphQL client
- [ ] `apps/api` - API server
- [ ] `apps/web` - Web application
- [ ] `apps/mobile` - Mobile application
- [ ] `docs/` - Documentation
- [ ] Root configuration

## Testing

<!-- Describe the tests you ran and how to reproduce them -->

### Test Steps

1.
2.
3.

### Test Checklist

- [ ] All existing tests pass (`pnpm test`)
- [ ] New tests added for new functionality
- [ ] Manual testing completed
- [ ] Tested on multiple browsers (if UI change)
- [ ] Tested on mobile (if mobile change)

## Build & Compilation

- [ ] `pnpm build` succeeds
- [ ] `pnpm res:build` succeeds (ReScript compilation)
- [ ] No TypeScript/ReScript errors
- [ ] GraphQL schema compiles (if changed)
- [ ] Relay compiler succeeds (if queries changed)

## Code Quality

- [ ] Code follows project conventions (see [DEVELOPMENT.md](../docs/DEVELOPMENT.md))
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated (if needed)
- [ ] ADR created/updated (if architectural change)

## Breaking Changes

<!-- If this is a breaking change, describe the impact and migration path -->

### Impact

<!-- What will break? -->

### Migration Guide

<!-- How should users update their code? -->

## Screenshots/Videos

<!-- If applicable, add screenshots or videos to demonstrate the changes -->

### Before


### After


## Performance Impact

<!-- Describe any performance implications of this change -->

- [ ] No performance impact
- [ ] Performance improved
- [ ] Performance degraded (with justification)

## Security Considerations

<!-- Address any security implications -->

- [ ] No security impact
- [ ] Security improvement
- [ ] Reviewed for security vulnerabilities
- [ ] No sensitive data exposed

## Deployment Notes

<!-- Any special deployment considerations? -->

- [ ] No special deployment steps required
- [ ] Requires database migration
- [ ] Requires environment variable changes
- [ ] Requires dependency updates
- [ ] Requires server restart

### Environment Variables

<!-- List any new or changed environment variables -->

```bash
# NEW_VAR=value
```

### Migration Steps

<!-- If database migration is needed -->

1.
2.

## Checklist

<!-- Final checks before requesting review -->

- [ ] Branch is up to date with base branch
- [ ] Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
- [ ] No merge conflicts
- [ ] PR title is clear and descriptive
- [ ] All CI checks passing
- [ ] Documentation updated (if needed)
- [ ] Reviewers assigned

## Additional Notes

<!-- Any additional context or notes for reviewers -->

---

**Reviewer Guidelines:**
- Check code quality and adherence to conventions
- Verify tests cover new functionality
- Ensure documentation is updated
- Consider performance and security implications
- Validate that changes align with project architecture
