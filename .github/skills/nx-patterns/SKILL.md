---
name: nx-patterns
description: Nx monorepo architecture, library layering, naming conventions, and generator strategy. Use when designing library structure, enforcing boundary rules, or creating new projects within the MEP workspace.
---

# Nx Monorepo Patterns & Architecture

This skill provides comprehensive architectural guidance for the MEP workspace Nx 22+ monorepo.

**Canonical Source**: Keep all Nx architecture, layering, naming, and command guidance here. Avoid duplicating this content in instruction files.

## Workspace Structure

| Pattern Type            | Path Format                           | Notes                                                             |
| ----------------------- | ------------------------------------- | ----------------------------------------------------------------- |
| Applications            | `apps/{app}`                          | Deployable artifacts only; keep logic in libs                     |
| Libraries (domain root) | `libs/{domain}`                       | Group related feature slices (e.g. `shared`, `hcui`, `livecount`) |
| Feature Slice           | `libs/{domain}/{feature-name}/{type}` | Types defined below                                               |

## Library Types & Dependency Rules

### Core Types

Enforced by eslint `@nx/enforce-module-boundaries` depConstraints in `.eslintrc.json`.

| Type        | Directory Pattern           | Purpose                                                | Allowed Dependencies              |
| ----------- | --------------------------- | ------------------------------------------------------ | --------------------------------- |
| feature     | `.../{feature}/feature`     | Orchestrating (smart) components & feature composition | ui, data-access, util, model, api |
| ui          | `.../{feature}/ui`          | Presentational / dumb components                       | ui, util, model                   |
| data-access | `.../{feature}/data-access` | State (NgRx), facades, services, queries, effects      | data-access, util, model, api     |
| util        | `.../{feature}/util`        | Pure functions, mappers, lightweight helpers           | util, model                       |
| api         | `.../{feature}/api`         | Typed API contracts (interfaces, DTOs), adapters       | model                             |
| model       | `.../{feature}/model`       | Domain interfaces and types (no logic)                 | nothing                           |

**Optional types** (only if already in use): `testing`, `config`. Keep minimal to avoid taxonomy bloat.

### Layering Diagram

```
Feature Layer (Smart Components)
    ↓
    ├─→ UI Layer (Dumb Components)
    │   ↓
    │   └─→ Util Layer
    │
    ├─→ Data-Access Layer (State/Facades/Services)
    │   ↓
    │   ├─→  Util Layer
    │   └─→ API Layer (Contracts)
    │       ↓
    │       └─→ Util Layer
    │
    └─→ API Layer (Feature API/Public Contract)
        ↓
        └─→ Util Layer
```

**Rules**:

- All library dependencies must follow Nx module boundaries enforced in `.eslintrc.json`
- No circular imports; respect the layering hierarchy
- Cross-domain feature imports are forbidden; use API contracts instead
- Util libraries can only depend on util or std libs

### Tagging System

Add tags in each `project.json` for enforcement and discoverability:

```jsonc
{
  "name": "hcui-estimate-data-access",
  "tags": ["domain:hcui", "type:data-access", "scope:lib"],
}
```

## Domain Organization

- **Shared Domain** (`libs/shared/`): Generic, cross-cutting concerns (navigation, estimating, forms, etc.)
- **Feature Domains**: Feature-specific libraries grouped by domain (e.g., `libs/hcui/`, `libs/livecount/`, `libs/electricaldomain/`)

### Cross-Domain Sharing (Boundary Anti-Patterns)

| Smell                                                  | Why It's Bad        | Solution                                            |
| ------------------------------------------------------ | ------------------- | --------------------------------------------------- |
| Feature importing another feature's component directly | Tight coupling      | Move shared piece to ui or api lib in shared domain |
| Data-access importing feature component                | Violates layering   | Extract interface/event contract in api lib         |
| Wildcard barrel (`export *`) across feature root       | Accidental exposure | Explicit exports in `index.ts`                      |
| Util holding stateful singletons                       | Hidden global state | Move to data-access service                         |

## Naming Conventions

Use consistent, path-based naming. Short names with intentional hierarchy.

| Artifact        | Example                                  | Pattern                          |
| --------------- | ---------------------------------------- | -------------------------------- |
| Feature lib     | `hcui-takeoff-graphical-feature`         | `{domain}-{feature}-feature`     |
| UI lib          | `shared-navigation-ui`                   | `{domain}-{feature}-ui`          |
| Data access lib | `shared-estimating-drawings-data-access` | `{domain}-{feature}-data-access` |
| Util lib        | `shared-datetime-util`                   | `{domain}-{feature}-util`        |
| API lib         | `shared-estimate-api`                    | `{domain}-{feature}-api`         |

**Guideline**: Avoid duplicating domain name inside feature segment (already implied by path).

## Generation Strategy

**Prefer generating at domain root** with explicit type folders:

```bash
# Good: explicit type in path
libs/livecount/estimate/feature/
libs/livecount/estimate/ui/
libs/livecount/estimate/data-access/

# Over: verbose naming without path clarity
libs/livecount-estimate-feature-lib/
libs/livecount-estimate-ui-lib/
```

**Command example**:

```bash
npx nx g @nx/angular:lib estimate/feature --directory libs/livecount --prefix livecount
```

## Common Nx Commands

| Command                                                                        | Purpose                               |
| ------------------------------------------------------------------------------ | ------------------------------------- |
| `npx nx graph --file=<project-name-graph>.json`                                | Visualize full dependency graph       |
| `npx nx graph --focus=<project-name> --file=<focused-project-name-graph>.json` | Focus on single project dependencies  |
| `npx nx build <app>`                                                           | Production build                      |
| `npx nx test <project>`                                                        | Run Jest tests                        |
| `npx nx lint <project>`                                                        | Lint project                          |
| `npx nx affected:test --base=origin/develop`                                   | Test only changed projects            |
| `npx nx affected --target=build --parallel`                                    | Build changed projects in parallel    |
| `npx nx format:write`                                                          | Auto-format entire workspace          |
| `npx nx g @nx/angular:lib <name>`                                              | Generate Angular library (standalone) |
| `npx nx g @nx/angular:component <name> --project=<proj>`                       | Generate component in lib             |
| `npx nx migrate latest`                                                        | Start framework upgrade               |

## Decision Checklist (When Adding Code)

| Question                             | If Yes             | If No                       |
| ------------------------------------ | ------------------ | --------------------------- |
| Is it deployable?                    | **App** in `apps/` | **Library** in `libs/`      |
| Combines multiple UI + state pieces? | **Feature lib**    | Split into UI + data-access |
| Pure transformation / formatting?    | **Util lib**       | Keep in feature/data-access |
| Reusable API contract?               | **API lib**        | Keep local first            |

## CI/CD Pattern Tips

| Goal                         | Command                                                   |
| ---------------------------- | --------------------------------------------------------- |
| Enforce affected-only builds | `npx nx affected --target=test --parallel`                |
| Track graph evolution        | `npx nx graph --file=project-graph.json` in docs pipeline |
| Monitor bundle size          | `npx nx build <app> --stats-json` + analyzer              |

## Migration & Upgrades

When upgrading Nx or Angular:

1. Run `npx nx migrate latest` (or specific version)
2. Review `migrations.json` and apply explicitly
3. Run `npx nx affected:test` and `npx nx affected --target=build`
4. Commit dependencies, then run migrations
5. Update this doc only if patterns materially change
