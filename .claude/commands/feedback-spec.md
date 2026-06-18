---
description: >
  Record developer implementation feedback for a Spec document. Captures whether the
  Spec was accurate to implement against (accurate / partially-accurate / inaccurate),
  appends to the Spec frontmatter, and logs to docs/specs/METRICS.md.
argument-hint: <JIRA_KEY> --accuracy <level> [--section <N>] [--comments "..."]
arguments: [key]
allowed-tools: Read Edit Write Bash(git log *) Bash(find . *)
disallowed-tools: Bash(npx *) Bash(npm *)
effort: low
disable-model-invocation: true
---

# Feedback Spec

Record implementation-time feedback for a Spec document. This command is for
**developers** who have implemented (or attempted to implement) a ticket from a
Spec — their ground-truth signal about spec accuracy.

## Command Usage

```bash
/feedback-spec <JIRA_KEY> --accuracy <level> [--section <N>] [--comments "<notes>"]
```

**`--accuracy` levels**:

| Level | When to use |
| --- | --- |
| `accurate` | Spec was correct and complete — implementation matched the plan closely |
| `partially-accurate` | Mostly right but required adjustments during implementation |
| `inaccurate` | Wrong or incomplete enough to cause significant rework |

**`--section <N>` (optional)**: Pin feedback to a specific section (1–9):
`1`=Overview, `2`=Background, `3`=Requirements, `4`=Technical Architecture,
`5`=Security Analysis, `6`=Implementation Plan, `7`=Testing Strategy,
`8`=Risk Assessment, `9`=Rollout.

**Examples**:

```bash
/feedback-spec HON-37116 --accuracy accurate
/feedback-spec HON-37116 --accuracy partially-accurate --section 6 --comments "Step 3 referenced a method that doesn't exist; had to create it"
/feedback-spec HON-37116 --accuracy inaccurate --comments "Facade selector names in section 4 were all wrong"
```

## Workflow

1. **Locate the spec file**: `docs/specs/$key/SPEC-$key*.md`

2. **Read existing frontmatter**: Extract `issueType`, `qualityScore`, `qualityBucket`,
   `status`, and existing `implementationFeedback` array if present.

3. **Append to Spec frontmatter** — add or extend `implementationFeedback` array.
   Do NOT overwrite existing entries — append:
  
   ```yaml
   implementationFeedback:
     - submittedAt: {ISO-8601 timestamp}
       accuracy: accurate | partially-accurate | inaccurate
       section: {section-number | null}
       comments: {user-provided notes | null}
   ```

4. **Append to metrics log** (`docs/specs/METRICS.md`, create if absent — see
   `/accept-spec` for header format):

   ```markdown
   | {date} | $key | {issueType|unknown} | feedback | {accuracy} | {section|—} | {score|N/A} | {comments|—} | {workflowId|legacy} |
   ```
  
   If the file has only 8 columns (legacy), append a `WorkflowId` column header first.

5. **Surface guidance**:

   | Accuracy | Suggested action |
   | --- | --- |
   | `accurate` | No action. Signal recorded for harness health tracking. |
   | `partially-accurate` | Consider updating spec section `{N}` with corrected information before the next developer uses it. |
   | `inaccurate` | Consider re-running `/create-specs $key` or correcting the spec manually. Run `/review-harness-health` if this pattern recurs. |

6. **Confirm to user**:

   ```markdown
   📝 Feedback recorded: docs/specs/$key/SPEC-$key-*.md
   Accuracy: {level}{, Section {N}}
   Metrics recorded in docs/specs/METRICS.md
   {Suggested action}
   ```

## Error Handling

- Spec file not found → report expected path and stop.
- `--accuracy` not provided or invalid → stop and list valid options.
- `--section` not between 1 and 9 → stop and explain valid values.
- `METRICS.md` cannot be written → report and stop.
- Do NOT modify any part of the spec file other than `implementationFeedback`.
