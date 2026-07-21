# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies (required after clone or package changes)
npm ci --legacy-peer-deps

# Post-install: generate license files (also runs automatically on install)
npm run setup-dx       # DevExtreme license
npm run setup-wijmo    # Wijmo license

# Serve / build a specific app (default app: hcui)
npx nx serve <app-name>
npx nx build <app-name>

# Run tests for a specific project
npx nx test <project-name>

# Run a single test file
npx nx test <project-name> --testFile=path/to/file.spec.ts

# Run only affected projects (used in CI and for local validation)
npm run affected:test
npm run affected:build

# Lint
npx nx lint <project-name>

# Clear caches when things go wrong
npm run reset           # clears Jest cache + Nx cache

# Dependency graph
npx nx dep-graph
```

If large builds fail with a heap error (`JavaScript heap out of memory`), set `NODE_OPTIONS=--max-old-space-size=8192` in your environment.

## Architecture

This is an **Angular 21 / Nx 22 monorepo** for MEP (Mechanical, Electrical, Plumbing) solutions. The default project (`nx.json → defaultProject`) is `hcui`.

### Top-level layout

```text
apps/        # Deployable applications (hcui, ecui, livecount, fabui, sxui, …)
libs/        # Shared libraries, organized by domain then feature then type
tools/       # Workspace build/dev tooling
automation/  # Testing and automation scripts
assets/      # Shared static assets
```

### Library naming and imports

Libraries live at `libs/{domain}/{feature}/{type}/src/index.ts` and are imported via path aliases defined in `tsconfig.base.json`:

```text
@hcworkspace/{domain}/{feature}/{type}
```

Example: `@hcworkspace/shared/platform/projects/data-access`

The six library types and their dependency rules (enforced by `.eslintrc.json` `@nx/enforce-module-boundaries`):

| Type          | Purpose                                    | May depend on                               |
| ------------- | ------------------------------------------ | ------------------------------------------- |
| `feature`     | Smart components with business logic       | `ui`, `data-access`, `util`, `model`, `api` |
| `ui`          | Presentational components                  | `ui`, `util`, `model`                       |
| `data-access` | NgRx state, effects, facades, API services | `data-access`, `util`, `model`, `api`       |
| `util`        | Pure helpers and utilities                 | `util`, `model`                             |
| `api`         | Typed API contracts, interfaces, DTOs      | `model`                                     |
| `model`       | Domain interfaces and types (no logic)     | nothing                                     |

Lower-level types must not depend on higher-level types. No circular dependencies.

### State management

NgRx is the standard for global state (store, effects, facades, selectors). `@ngrx/signals` and `@ngrx/component-store` are used for local/component-scoped state. Angular signals are used for local component state.

### Key shared domains under `libs/shared/`

- `platform/` — auth (`mep-authenticate`), projects, licensing, feature flags, user settings, logging (LogRocket), Gainsight
- `estimating/` — estimating domain components and services
- `user-interface/` — shared UI components
- `utilities/` — workspace-wide helpers
- `canvas-framework/` — 2D/3D canvas abstractions
- `application/` — app-shell and bootstrapping patterns

### Component patterns

All components are **standalone** (Angular 21+). Component prefix is `mep`. SCSS is the stylesheet format for all components.

Naming conventions:

- Components: `PascalCaseComponent`
- Services: `PascalCaseService`
- Interfaces: `IPascalCase` (prefix `I`)
- Guards/resolvers use `.` as type separator (e.g., `my-route.guard.ts`)

### Generating code

```bash
npx nx g @nx/angular:lib {domain}/{feature}/{type}
npx nx g @nx/angular:component {name} --project={project}
npx nx g @nx/angular:service {name} --project={project}
```

## Testing

See `.github/instructions/testing.instructions.md` for the full testing conventions (Jest + 100% coverage + mock lifecycle rules).

## Security rules

See `.github/instructions/security.instructions.md` for all security rules (XSS, CSRF, subscriptions, route guards).

## Nx workspace rules (from `AGENTS.md`)

- Prefer targeted project runs (`npx nx test <project>`) over workspace-wide commands unless the change genuinely spans multiple projects.
- After code changes, validate only the touched project (lint + test + build).
- Do not start `serve` or watch tasks unless needed to verify a change.
- When creating libraries, preserve tagging conventions: `domain:*`, `type:*`, `scope:lib`.
- Inspect `npx nx dep-graph` or project `project.json` before inferring dependencies or targets.
