# HCUI Takeoff Shared Scope

Libraries within this `hcui/takeoff/shared` scope are intended to be consumed by more than one takeoff-related feature library within the HCUI domain, and MAY also be reused by other HCUI domain features when appropriate.

Use this scope for cross-cutting UI components, utilities, lightweight presentation elements, and contracts that:

- Are generic across multiple takeoff sub-features (estimate, graphical, split-window, summary, etc.)
- Do not belong exclusively to a single feature slice
- Benefit from a stable, discoverable location to reduce duplication

## Folder Conventions

| Path    | Purpose                                                                                   |
| ------- | ----------------------------------------------------------------------------------------- |
| `ui/`   | Pure presentational (dumb) components shared across takeoff features                      |
| `util/` | (Add only if needed later) Pure stateless helper functions shared across takeoff features |
| `api/`  | (Add only if needed later) Shared interfaces / DTO contracts reused across features       |

Avoid adding feature orchestration, NgRx feature state, or domain-specific branching logic here. If something starts to accumulate complex feature-specific behavior, move it back into that feature's own library.

## Dependency Guidance

Follow Nx layering rules:

```
apps -> feature -> (ui | data-access) -> (api) -> util
```

Within this scope:

- `ui` MUST remain presentation-only (no direct data-access or feature imports)
- Keep exports explicit to avoid accidental leaking of internal symbols

## Naming & Tags

Generated libraries here should use tags similar to:

```
["domain:hcui", "type:ui", "scope:lib", "area:takeoff-shared"]
```

Adjust `type:*` accordingly if adding util/api libraries later.

## Contribution Notes

Before adding a new library or component here—ask:

1. Is it needed by at least two separate takeoff feature slices? (If not, keep it local first.)
2. Is the API stable enough to share?
3. Can it stay free of feature-specific side effects?

If all yes, this shared scope is appropriate.
