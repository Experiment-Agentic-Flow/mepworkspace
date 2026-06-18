---
description: >
  Mark a validated Spec document as accepted before implementation begins. Updates
  the Spec frontmatter (status, acceptedAt, acceptedComments) and appends an accepted
  row to docs/specs/METRICS.md for spec quality tracking.
argument-hint: <JIRA_KEY> [--comments "..."]
arguments: [key]
allowed-tools: Read Edit Write Bash(git log *) Bash(find . *)
disallowed-tools: Bash(npx *) Bash(npm *)
effort: low
disable-model-invocation: true
---

# Accept Spec

Mark a validated Spec document as accepted, recording the acceptance signal that
feeds the spec quality feedback loop.

## Command Usage

``` bash
/accept-spec <JIRA_KEY> [--comments "<optional notes>"]
```

**Examples**:

``` bash
/accept-spec HON-37116
/accept-spec HON-37116 --comments "Revised section 4.2 before accepting"
```

## Workflow

1. **Locate the spec file**: Find the spec at `docs/specs/$key/`. Accept the first
   file matching `SPEC-$key*.md` (`SPEC-{KEY}.md`, `SPEC-{KEY}-Epic.md`, or
   `SPEC-{KEY}-Spike.md`).

2. **Read existing frontmatter**: Extract current `issueType`, `qualityScore`,
   `qualityBucket`, `workflowId` if present.

3. **Update Spec frontmatter** — add or update only these fields:

   ```yaml
   status: accepted
   acceptedAt: {ISO-8601 timestamp}
   acceptedComments: {user-provided comments | null}
   ```

   Do NOT modify any other part of the spec file.

4. **Append to metrics log**: Add a row to `docs/specs/METRICS.md` (create with
   standard header if it does not exist):

   **Header** (when creating for the first time):

   ```markdown
   # Spec Quality Metrics

   This file records spec acceptance/rejection signals as a proxy for spec quality ("Keep Rate").
   Rejection reasons help identify which workflow steps produce the most rework.

   | Date | Key | Type | Status | Reason | Section | Score | Comments | WorkflowId |
   | ------ | ----- | ------ | -------- | -------- | --------- | ------- | ---------- |------------|
   ```

   **Row to append**:

   ```markdown
   | {date} | $key | {issueType|unknown} | accepted | — | — | {qualityScore|N/A} | {comments|—} | {workflowId|legacy} |
   ```

5. **Confirm to user**:

   ``` markdown
   ✅ Spec accepted: docs/specs/$key/SPEC-$key-*.md
   Metrics recorded in docs/specs/METRICS.md
   ```

## Error Handling

- Spec file not found → report the expected path and stop.
- `docs/specs/METRICS.md` cannot be written → report and stop; do NOT silently skip.
- Do NOT modify any other part of the spec file — frontmatter fields only.
