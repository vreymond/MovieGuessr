# Contributing to MovieGuessr

## Project Origin

MovieGuessr was originally created by Valentin Reymond.

Contributions are welcome.

## Workflow

Read [docs/architecture.md](docs/architecture.md) first: it tells where things are and what to check before a change.

Development happens on the `develop` branch, which must always work. The `main` branch only receives version bumps, merged from `develop`.

1. Create a branch from the latest `develop`, dedicated to a single objective.
2. Keep the change focused and follow the conventions already used in the code. `.editorconfig` defines the formatting basics.
3. Add or update tests when behavior changes.
4. Record notable changes under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
5. Open a pull request to `develop`. Merge commits are preferred, so that every commit stays in the history.

Run the checks before submitting:

```sh
npm run check
npm run build
```

## Types

Branches, commits, and pull requests share the same types:

| Type | Purpose |
| --- | --- |
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation |
| `style` | Formatting without behavioral changes |
| `refactor` | Code restructuring |
| `perf` | Performance improvement |
| `test` | Tests |
| `build` | Build system, packaging, and dependencies |
| `ci` | Continuous integration |
| `chore` | General maintenance |
| `revert` | Revert changes |

## Branches

Name branches `<type>/<short-description>`, in lowercase kebab-case: `feat/user-settings`. When an issue exists, its number may come first: `fix/24-invalid-configuration`.

Two more prefixes are available: `hotfix/` for urgent fixes (commit type `fix`) and `release/` for release preparation (commit type `chore`).

## Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `<type>(<scope>): <description>`. The scope is optional.

- Use an imperative verb, a lowercase first letter, no final period, and at most 72 characters.
- Keep commits atomic. Explain the reason in the body when it is not obvious.
- Mark incompatible changes with `!` or a `BREAKING CHANGE:` footer.

```text
feat(ui): add settings panel
fix(security): validate untrusted input
feat(config)!: redesign configuration format
```

## Pull requests

The title uses the commit format. Keep each pull request small, and use the relevant sections in its description:

- **Summary:** the purpose of the change.
- **Changes:** the main modifications.
- **Testing:** the checks that were really executed, and their results.
- **Screenshots:** for visual changes.
- **Breaking Changes:** what breaks, and how to migrate.
- **Related Issues:** existing issues only.

## Versions and changelog

- Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Maintainers decide version changes; do not change the version in a regular pull request.
- The authoritative version number is defined in `package.json`.
- Release tags use the `v0.1.0` format.
- The changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with the categories Added, Changed, Deprecated, Removed, Fixed, and Security. Describe what matters to users and contributors, not every commit. A dated version section is created only when that version is released.

## General rules

- Write code, comments, documentation, commits, issues, and pull requests in English.
- Never commit secrets, credentials, or personal configuration.

Report security issues as described in [SECURITY.md](SECURITY.md), not in a public issue.
