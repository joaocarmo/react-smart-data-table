# AGENTS.md

Instructions for coding agents working on `react-smart-data-table`, a data table component for React that needs no configuration.

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. It has the rules for every contributor: setup, checks, pull requests and releases.

## Before you finish

Run `pnpm check` and report the result of each check.

## Pull requests

- Use the PR template in `.github/PULL_REQUEST_TEMPLATE.md`.
- Use Conventional Commits for commit messages and PR titles, such as `fix: correct the type of dataKeyResolver`.
- List problems you found but did not fix under a "Related, not done" heading in the PR body, each with the file and line.
- Do not edit `dist/`, `pnpm-lock.yaml` or `.github/workflows/actions.lock` by hand, or the version in `package.json`. The release sets the version.
- Never merge a PR, publish a release, or weaken a check to make it pass.

## Code

- The library ships only ES modules, and React is a peer dependency. Keep every runtime dependency in the `external` list of `vite.config.ts`.
- `example/` is the public demo. Update it when a prop changes.
