---
name: specs-fix-approach-evaluation
description: Evaluate whether a bug fix should be applied inline or requires a refactor/shared abstraction. Detects code duplication signals by searching for how the same concern is solved elsewhere in the codebase. Emits a Fix Options table when a refactor signal is found; proceeds normally otherwise. REQUIRED for Bug and Regression Bug issue types after root cause is identified.
---

# Specs Fix Approach Evaluation

## Purpose

Before committing to a single fix approach, determine whether applying the fix inline would introduce or perpetuate code duplication. The goal is to surface trade-offs and let the developer make an informed choice — not to automatically pick the simplest path.

## Trigger

Execute this skill for **Bug** and **Regression Bug** issue types, immediately after the root cause is identified in the Technical Context research phase.

Do **not** execute for Story, Task, Epic, or Spike issue types.

---

## Steps (execute in order)

### Step 1 — Identify the fix concern

From the root cause analysis, extract:

- The specific pattern, logic, or behavior that needs to change (e.g., a null-guard, an API call, a type coercion, an event handler)
- The affected file(s) and method(s)
- The core symbol or concept the fix operates on (e.g., a method name, a state property, a shared interface)

### Step 2 — Search for how the same concern is handled elsewhere

Search the codebase for other places that implement the same pattern or solve the same concern. Use all of the following strategies:

**2a. Symbol-level search** — search for the affected method, property, or interface name:

```bash
grep -r "{affected_symbol}" apps/ libs/ --include="*.ts" -l
```

**2b. Pattern-level search** — search for the structural pattern (e.g., the null-guard idiom, the API call shape, the error handling form):

```bash
grep -r "{pattern_snippet}" apps/ libs/ --include="*.ts" -n
```

**2c. Semantic search** — use `semantic_search` or `codebase` tool to find conceptually similar implementations across the workspace, even if the symbol names differ.

**2d. Existing abstractions** — check whether a utility, service, pipe, or base class already exists that is responsible for this concern:

- `libs/shared/utilities/` — workspace-wide helpers
- `libs/shared/user-interface/` — shared UI patterns
- `libs/shared/platform/` — auth, logging, feature flags
- Any `*.service.ts`, `*.util.ts`, `*.pipe.ts`, or `*.facade.ts` in the affected domain

For each match found, note: file path, line numbers, and how the pattern is implemented there.

### Step 3 — Evaluate refactor signals

A **refactor signal** is present if **any** of the following is true:

| Signal                               | Description                                                                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **Duplication**                      | The same logic (≥2 near-identical implementations) already exists in ≥2 other files                              |
| **Bypassed abstraction**             | An existing utility/service/helper is already responsible for this concern but is not being used at the bug site |
| **Inline fix clones existing logic** | Applying the fix as a local patch would require copy-pasting logic that is centralized elsewhere                 |
| **Pattern inconsistency**            | Other parts of the codebase solve the same problem differently — the fix would add a third inconsistent approach |

If **no signal is detected**: proceed to Step 5 (normal single fix).

If **any signal is detected**: proceed to Step 4.

### Step 4 — Emit Fix Options table (refactor signal detected)

Produce a `## Fix Options` section in the Technical Context (`CONTEXT-{JIRA_KEY}.md`). Always include at least two options: a local patch and a refactor/reuse path. Add a third option only if a genuinely distinct approach exists.

```markdown
## Fix Options

> **Refactor signal detected**: {one sentence describing what triggered it — e.g., "the same null-guard pattern already exists in `ProjectService.getActive()` and `EstimateService.getCurrent()`; a local patch would create a third inconsistent copy"}.
>
> Select one option before implementation proceeds. Log your choice as a comment on the Jira ticket or reply in the spec review.

| #   | Approach                       | What changes                                                                                         | Trade-offs                                                                                                                          | Recommended?             |
| --- | ------------------------------ | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1   | **Local patch**                | Apply the fix inline at `{file}:{line}` only; no structural change                                   | Fastest to ship; introduces duplication with `{other_file(s)}`; future bugs in the same pattern will need fixing in multiple places | No — adds tech debt      |
| 2   | **Reuse existing abstraction** | Route the bug site through the existing `{utility/service/helper}` that already handles this concern | Slightly more effort; eliminates the inconsistency; consistent with how `{other_file}` solves the same problem                      | Yes                      |
| 3   | **Extract shared abstraction** | Refactor the pattern into a new shared utility/service, update all {N} call sites                    | Most effort; removes all duplication; warranted if ≥3 sites or the concern is cross-domain                                          | If N ≥ 3 or cross-domain |
```

Replace all `{placeholders}` with concrete values from the codebase search in Steps 1–2.

After emitting the Fix Options table:

- **Do not generate an Implementation Plan** in the Technical Context.
- **Do not proceed to Spec generation**.
- In `SPEC-{JIRA_KEY}.md` Section 2 (Open Questions), log:

```markdown
1. Fix approach not yet selected — see [Fix Options](CONTEXT-{JIRA_KEY}.md#fix-options) in CONTEXT. — Owner: Developer / Tech Lead — Blocking: **Yes**
```

### Step 5 — Normal single fix (no refactor signal)

If no refactor signal was detected, document the fix in the Technical Context as:

````markdown
## Proposed Fix

**Approach**: {one-sentence description}

**Before** (`{file}:{line_range}`):

```{language}
{existing code with 5–10 lines of context}
```
````

**After**:

```{language}
{fixed code}
```

```

Proceed normally to Implementation Plan and Spec generation.

---

## Output Summary

| Outcome | Fix Options table | Implementation Plan | SPEC Open Question |
|---------|------------------|--------------------|--------------------|
| No refactor signal | Not emitted | Generate normally | Not added |
| Refactor signal detected | Emitted in CONTEXT | **Blocked** | Added as blocking |
```
