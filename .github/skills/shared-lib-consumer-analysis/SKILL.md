---
name: shared-lib-consumer-analysis
description: Enumerate every downstream consumer of a modified shared library and produce a breaking-change impact table. REQUIRED when any change touches exported symbols in libs/shared/ or any library spanning more than one app/domain.
---

# Shared Library Consumer Analysis

## Purpose

Identify every app and library that will fail to compile if an exported symbol in a shared library changes. Undetected consumers are the primary cause of post-implementation compilation errors.

## Trigger

Execute this skill if **any** of the proposed changes modify exported symbols (functions, classes, interfaces, types, method signatures, constructor parameters) in:

- Any library under `libs/shared/`
- Any library whose dependents span more than one application or domain

If no shared library is modified, state `Shared library modified: No` and skip this skill entirely.

## Substeps (execute in order)

### 1. Enumerate downstream dependents

Use `nx-mcp-server/*` tools (preferred) or run:

```bash
# All projects that depend on the modified library:
npx nx show projects --affected --base=HEAD~1 --head=HEAD

# Full dependency graph focused on the changed lib:
npx nx graph --focus=<lib-project-name>
```

Collect every app and lib that depends **directly or transitively** on the modified library.

### 2. Identify each changed exported symbol

For every file in the shared lib being modified, list:

- Exported function names whose signatures change (parameter types, return types, arity)
- Exported interfaces / types whose shape changes (added/removed/renamed properties)
- Exported class names whose public API changes (method signatures, constructor parameters)

### 3. Search all dependents for usages

```bash
# Find all TypeScript files that reference the changed symbol:
grep -r "ChangedSymbolName" apps/ libs/ --include="*.ts" -l
```

Use `grep_search` (preferred) or `semantic_search` on each changed symbol name. For each hit: note the file path, the specific line(s) using the symbol, and the call/import pattern.

### 4. Annotate each consumer file

For each file identified in Step 3:

- Tag with `⚠️ Breaking Change — update required`
- Show the current usage (before) and the required update (after)
- Note which app or lib the file belongs to

### 5. Produce the Shared Library Impact Table

Embed this table in the Technical Context under the heading `## Shared Library Impact`:

| App / Library     | Project Tag   | File                       | Line | Symbol Used        | Breaking Change                  |
| ----------------- | ------------- | -------------------------- | ---- | ------------------ | -------------------------------- |
| `apps/hcui`       | `domain:hcui` | `feature/.../component.ts` | ~42  | `changedMethod()`  | Signature change — add new param |
| `libs/shared/foo` | `type:util`   | `src/index.ts`             | ~5   | `ChangedInterface` | Property removed — update type   |

Add a confirmation line below the table:

> "All downstream dependents enumerated via Nx workspace graph on `<date>`"

## Required CONTEXT declarations

In the Technical Context, near the `Backend services required` line, add:

```
Shared library modified: Yes
```

or

```
Shared library modified: No — consumer analysis not required
```

## Block condition

A Technical Context with `Shared library modified: Yes` that is missing the `## Shared Library Impact` table **MUST NOT** proceed to Spec generation. Return a blocker report to the orchestrator.

## Fallback

If `nx graph` and `nx-mcp-server/*` tools are unavailable:

- Use `grep -r "<SymbolName>" apps/ libs/ --include="*.ts" -l` directly for each changed symbol.
- Document the limitation: "Nx graph unavailable — consumer list derived from grep; may be incomplete."
- Flag as Open Question for developer verification before implementation.
