# Contributing to Recube

Thank you for your interest in contributing to **Recube**! Whether you want to report a bug, suggest a new feature, fix an algorithm, or submit a Pull Request, your help is appreciated.

## Reporting Bugs & Requesting Features

Please use [GitHub Issues](https://github.com/warapolj/recube/issues/new/choose):
- **Bug Report:** Include the page URL, steps to reproduce, and screenshots if relevant.
- **Feature Request:** Describe the problem or training workflow you'd like to improve.

## Submitting a Pull Request (PR)

1. **Fork** the repository and create a new branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. **Install dependencies** and run the local dev server:
   ```bash
   pnpm install
   pnpm db:migrate:local
   pnpm dev
   ```
3. **Make your changes** cleanly:
   - Keep UI components reusable (`src/client/components/`).
   - Add or update unit/component tests (`src/**/*.test.{ts,tsx}`).
4. **Verify before pushing:**
   ```bash
   pnpm test
   pnpm typecheck
   pnpm build
   ```
5. **Open a Pull Request** against `main` using the PR template and describe what you changed and why.

## Code Guidelines

- Use TypeScript strictly (`tsc --noEmit` must pass with 0 errors).
- Keep all UI copy in English.
- Prefer reusable UI primitives (`ModernSelect`, `PillTabs`, `PageHeader`, `TwistyCube`, `PuzzlePreviewThumb`, `AlgCaseDrawer`) instead of duplicating markup.
- Always pass `{ replace: true }` when updating filter/tab query params via `setSearchParams` so browser Back navigates cleanly.
