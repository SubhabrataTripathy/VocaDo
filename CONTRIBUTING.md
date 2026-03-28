# Contributing to VocaDo

Thank you for helping make VocaDo better! 🎙️

## Getting Started

1. Fork the repo and clone locally
2. Follow the [Installation](./README.md#installation) steps
3. Create a feature branch: `git checkout -b feat/your-feature`
4. Make your changes, write tests
5. Open a Pull Request against `develop`

## Development Workflow

```
main       → production-ready, protected
develop    → integration branch
feat/*     → new features
fix/*      → bug fixes
chore/*    → maintenance
```

## Code Style

- **TypeScript** everywhere — no `any` unless truly unavoidable
- **Prettier** + **ESLint** enforced on commit
- Component files: `PascalCase.tsx`
- Service/utility files: `camelCase.ts`
- Run `npm run lint:fix` before pushing

## Commit Convention

```
feat:     New feature
fix:      Bug fix
docs:     Documentation only
style:    Formatting (no logic change)
refactor: Code restructure (no behavior change)
test:     Adding/updating tests
chore:    Build / CI / config
```

Example: `feat: add multilingual TTS voice support`

## Testing

- Write unit tests for all utility functions and services
- Test files live in `__tests__/`
- Run: `npm test`

## Reporting Bugs

Open a GitHub Issue with:
- Device / OS version
- Steps to reproduce
- Expected vs actual behavior
- Relevant logs (from Metro or device)

## Feature Requests

Open a GitHub Discussion before building large features so we can align on direction.
