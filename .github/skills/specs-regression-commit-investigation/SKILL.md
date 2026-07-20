---
name: specs-regression-commit-investigation
description: Identify the specific commit(s) most likely responsible for introducing a regression. Produces a ranked suspect-commit list with confidence scores for embedding in the Regression Analysis section of the Technical Context. REQUIRED for Regression Bug issue types.
---

# Specs Regression Commit Investigation

## Purpose

Pinpoint the offending commit(s) within the regression window using git history, codebase analysis, and Bitbucket enrichment. The output feeds directly into the `## Regression Analysis` section of `CONTEXT-{JIRA_KEY}.md`.

## Trigger

Execute this skill if and only if the issue type is **Regression Bug**. Skip entirely for Bug, Story, Task, Epic, and Spike.

---

## Steps (execute in order)

### Step 1 — Extract the regression window

From the Requirement Brief:

- Look for "was working in version X / broken in version Y", a broken-since date, a broken build number, or a specific environment reference.
- If no explicit window is stated, use the Jira ticket creation date as the upper bound and fall back to the last 30 days as a search range.
- Record: `regressionSince` (date or tag), `lastKnownGood` (date or tag).

### Step 2 — Identify candidate files

Using the codebase analysis already completed in the calling agent's Step 2:

- Produce a list of file paths most likely to be the source of the bug.
- If the list is empty, expand with a broader `semantic_search` on keywords from the bug description.

### Step 3 — Git log sweep

For each candidate file:

```bash
# With a date window:
git log --oneline --since="<regressionSince>" --until="$(date +%Y-%m-%d)" -- <file_path>

# With version tags (preferred when available):
git log --oneline <lastKnownGood>..<HEAD> -- <file_path>

# Broad keyword search across all files (fallback):
git log --oneline --grep="<keyword_from_bug>" --since="<regressionSince>"
```

Collect all commit hashes returned. If the list exceeds 20 commits, filter first by commits that touch more than one candidate file.

### Step 4 — Commit triage

For each commit hash:

```bash
# Files the commit touched:
git show --stat <hash>

# Diff for each candidate file:
git diff <hash>^ <hash> -- <file_path>
```

For each commit note:

- Files changed and lines modified
- Whether the changed method/property is directly related to the bug symptom
- Commit message relevance

### Step 5 — Bitbucket enrichment

Use as a complement when git history lacks PR context:

- Call `mcp_etools_bitbucket_get-commits` filtered to the regression window to obtain PR-associated metadata.
- For each suspicious commit hash, call `mcp_etools_bitbucket_get-pull-request` to get PR title, description, and linked Jira key.

### Step 6 — Confidence scoring

Assign each candidate commit a confidence level:

| Confidence | Criteria                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| **High**   | Commit touches the exact method/property named in the bug report AND was merged within the regression window |
| **Medium** | Commit touches the same file/component but the changed method is adjacent, not the direct cause              |
| **Low**    | Commit is within the time window but only has indirect file overlap                                          |

Rank candidates High → Medium → Low. Present at most the top 3.

### Step 7 — Fallback

If `execute` is unavailable or git commands fail:

- Use `etools/bitbucket_get-commits` as the primary investigation tool.
- Filter by date range and cross-reference file paths manually from PR diffs via `etools/bitbucket_get-pull-request`.
- If Bitbucket tools also fail: document as a **Manual Investigation Required** blocker with explicit reproduction steps for the developer.

---

## Output

Embed the result in `CONTEXT-{JIRA_KEY}.md` under `## Regression Analysis`:

```markdown
## Regression Analysis

**Regression Window**: <regressionSince> → <lastKnownGood or today>
**Affected Files**: <candidate file paths>

### Suspected Offending Commit(s)

| Commit    | Date       | Author   | Message                                   | Confidence |
| --------- | ---------- | -------- | ----------------------------------------- | ---------- |
| `abc1234` | 2026-04-15 | Jane Doe | refactor: update estimate service loading | High       |

### Evidence

<reasoning linking the commit diff to the bug symptom>

### Root Cause Hypothesis

<reasoned explanation>
```
