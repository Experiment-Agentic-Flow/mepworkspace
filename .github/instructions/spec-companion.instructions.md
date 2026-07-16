---
applyTo: "**/*.ts"
description: "Use when creating or modifying production TypeScript classes — enforces creating/updating the co-located *.spec.ts in the same change."
---

> Companion-spec mandate for the MEP Workspace Angular/Nx monorepo.
> For test conventions, mock lifecycle, and examples, load: `.github/skills/unit-testing/SKILL.md`
> For automated diff-based test generation, load: `.github/agents/unit-test-generator.agent.md`

## Companion Spec Rule

When you **create a new** exported class or **change the public surface of an existing** one, you MUST create or update its co-located `*.spec.ts` in the **same change** — not as a follow-up.

This applies to:

- Components (`*.component.ts`)
- Services (`*.service.ts`)
- Directives (`*.directive.ts`)
- Pipes (`*.pipe.ts`)
- Guards / resolvers (`*.guard.ts`, `*.resolver.ts`)
- NgRx effects, reducers, facades, and selectors
- Any other exported class or exported function that carries logic

The spec file is co-located next to its source (`foo.service.ts` → `foo.service.spec.ts`), per repo convention.

## Why This Rule Exists

The coverage mandate in `.github/instructions/testing.instructions.md` is scoped to `**/*.spec.ts`, so it only activates once a spec already exists. This file closes that gap: it fires while you are editing the **production** file, ensuring the spec is produced at the moment the class is created — not left for a later flow to discover.

## Scope & Exclusions

Do **not** require a companion spec for:

- `*.spec.ts` files themselves
- Barrel/index files (`index.ts`) and public-API re-exports
- `*.module.ts` files with no logic
- Type-only files: interfaces, types, enums, tokens, and constants with no behavior
- Generated files (e.g. `*.generated.ts`) and environment files

If a change is purely a comment, formatting, or local-variable rename with no behavior change, no new test cases are required.

**Renaming a class or its file is not exempt.** The spec is co-located by filename, so a rename requires you to rename the `*.spec.ts` alongside it (`foo.service.ts` → `foo.service.spec.ts`), and update the `describe(...)` title and import paths to match. No new coverage is needed, but the spec must move and be kept consistent.

## Definition of Done

- The new/changed class has a co-located `*.spec.ts` covering its behavior.
- Tests follow `.github/skills/unit-testing/SKILL.md` (style, mock lifecycle, artifact-specific expectations).
- Coverage meets the workspace mandate: **100% branches, functions, lines, and statements** (`jest.config.mts → coverageThreshold`).

If you cannot write the companion spec in the same change, call it out explicitly to the user rather than silently omitting it.
