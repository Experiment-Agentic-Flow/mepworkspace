---
name: specs-complexity-assessment
description: Two-stage classifier that assigns minimal/standard/comprehensive research depth to a ticket before and after scope-narrowing.
---

# Specs Complexity Assessment

Classifies a ticket as **minimal**, **standard**, or **comprehensive** research depth. Classification is two-stage to avoid circularity — shared library involvement is only discoverable during codebase analysis, not before it.

Run this skill at the start of every Tech Researcher agent **before** touching the codebase:

1. Stage 1 (BRIEF-only) → initial classification
2. Scope-narrow (step 2a) → read `project.json` for each impacted project
3. Stage 2 (post-scope) → escalate if evidence warrants

Stage 2 can only **escalate** — it never de-escalates a Stage 1 result.

---

## Stage 1 — Pre-Research Classification (BRIEF-only signals)

Read `BRIEF-{KEY}.md`. Do not touch the codebase yet. Classify using the signals below. Each signal can independently move the classification; use the highest classification reached.

### AC Count and Testability

| ACs                                            | Classification                                 |
| ---------------------------------------------- | ---------------------------------------------- |
| ≤2 simple, clearly scoped                      | minimal                                        |
| 3–4 ACs                                        | standard (default; other signals may escalate) |
| ≥5 ACs, or ACs that cross component boundaries | lean comprehensive                             |

### Issue Type

| Issue type                                | Base classification |
| ----------------------------------------- | ------------------- |
| Bug with isolated, clearly scoped symptom | minimal             |
| Story / Task                              | standard            |
| Spike                                     | standard            |
| Epic                                      | comprehensive       |

### Parent Epic

| Signal                                                                              | Effect       |
| ----------------------------------------------------------------------------------- | ------------ |
| No parent Epic                                                                      | lean minimal |
| Parent Epic exists with a known HLD at `docs/specs/{EPIC_KEY}/high-level-design.md` | standard     |
| Parent Epic exists, no HLD found                                                    | standard     |

### Keyword Signals in BRIEF Description

Scan the BRIEF description and summary for these keyword groups:

| Keywords (case-insensitive)                                                                       | Effect                        |
| ------------------------------------------------------------------------------------------------- | ----------------------------- |
| "new service", "shared", "cross-team", "migration", "cross-cutting", "platform", "infrastructure" | escalate to comprehensive     |
| "api", "endpoint", "backend", "http", "rest", "graphql"                                           | escalate to at least standard |
| "typo", "label", "colour", "color", "wording", "copy", "text change"                              | lean minimal                  |

---

## Stage 2 — Post-Scope Escalation (project.json reads)

After step 2a scope-narrowing has identified the impacted projects, read their `project.json` files (no CLI needed — these are instant workspace config reads) and escalate if warranted.

**Never use `npx nx show projects --affected`** for this step. That command is git-diff based and returns meaningless results before any code changes exist, which is always the case at research time.

### Shared Library Detection

A project is a shared library if **any** of the following are true:

- Its path starts with `libs/shared/`
- Its `project.json` `tags` array contains `scope:shared` or `domain:shared`

**Do not** use `type:feature`, `type:data-access`, etc. as shared-lib signals — these are layer tags present on every ordinary library and will produce false escalations on most tickets.

**Tag parsing note:** Tags may be stored as space-separated tokens within a single string (e.g., `"domain:shared type:model scope:shared"`). Always split on spaces and filter for the target prefix — do not rely on exact full-string matching.

| Shared library in impacted set | Effect                        |
| ------------------------------ | ----------------------------- |
| Yes                            | escalate to at least standard |

### Domain Count

Count distinct `domain:*` tag values across all impacted projects. Split each tags string on spaces, filter for the `domain:` prefix, collect unique values.

| Distinct domains | Effect                    |
| ---------------- | ------------------------- |
| ≤2 domains       | no escalation             |
| >2 domains       | escalate to comprehensive |

---

## Depth Mapping

The final classification after Stage 2 determines research scope. **All relevance gates remain active regardless of depth** — the depth classification controls breadth of search, not whether mandatory checks run.

### Minimal

- Read the key files named in the BRIEF plus their direct importers (one level)
- Backend Discovery checklist still runs; if it returns No, skip backend discovery
- Shared-lib consumer analysis only if a shared library is confirmed to be modified
- Skip multi-strategy semantic search; a targeted `grep_search` is sufficient
- Implementation plan: produce but keep brief (3–5 steps)

### Standard

- Current full research behavior — all existing steps at normal breadth
- Backend Discovery checklist runs; discovery executes if result is Yes
- Shared-lib consumer analysis if any shared lib is touched
- Use `semantic_search` + `grep_search` as normal

### Comprehensive

- Widen search scope: read more files, use multiple search strategies per component
- Backend Discovery checklist runs; if Yes, backend discovery is higher priority (run before other analysis rather than after)
- Shared-lib consumer analysis runs eagerly (before codebase analysis, not after)
- Full `dep-graph` may be consulted here if cross-project dependency tracing is required

---

## Output

After classification, record the result at the top of the Technical Context under a `## Classification` comment block (not rendered as a heading in the final doc — use an HTML comment):

```
<!-- Complexity: standard | Stage 1: 3 ACs, no keyword signals | Stage 2: 1 project, no shared libs -->
```

Also record the classification in the `audit.log` entry for this research run (see D — Append-Only Workflow Audit Log).

---

## Step Ordering Within Tech Researcher

The correct sequence is:

1. Stage 1 classify (this skill — BRIEF-only)
2. Scope-narrow (step 2a, agent-specific)
3. Stage 2 escalate (this skill — `project.json` reads on narrowed project list)
4. Assumption registry (C — `specs-ambiguity-detection/SKILL.md`)
5. Codebase analysis (step 2b, scoped to narrowed projects at confirmed depth)

This ordering ensures the assumption registry runs with the final confirmed depth level.
