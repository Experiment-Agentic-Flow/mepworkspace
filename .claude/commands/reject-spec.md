---
description: >
  Mark a Spec document as rejected with a categorized reason. Updates the Spec
  frontmatter and appends a rejected row to docs/specs/METRICS.md. Surfaces remediation
  guidance (which agent/skill to inspect) based on the rejection reason code.
argument-hint: <JIRA_KEY> --reason <code> [--section <N>] [--comments "..."]
arguments: [key]
allowed-tools: Read Edit Write Bash(git log *) Bash(find . *)
disallowed-tools: Bash(npx *) Bash(npm *)
effort: low
disable-model-invocation: true
---

# Reject Spec

## Command Usage

```bash
/reject-spec <JIRA_KEY> --reason <reason-code> [--section <N>] [--comments "<notes>"]
```

**`--reason` codes**:

| Code                  | When to use                                                               |
| --------------------- | ------------------------------------------------------------------------- |
| `wrong-requirements`  | Spec misunderstood or misrepresented the Jira requirements                |
| `wrong-architecture`  | Technical approach contradicts existing architecture or Nx patterns       |
| `wrong-api-contracts` | Endpoint paths, DTO shapes, or service names were incorrect or fabricated |
| `missing-edge-cases`  | Important acceptance criteria or edge cases were omitted                  |
| `other`               | None of the above — add `--comments` to explain                           |

**`--section <N>` (optional)**: Pin the rejection to a specific spec section.

- **Story/Task/Bug**: `1`=Implementation Plan, `2`=Open Questions, `3`=Risks,
  `4`=Acceptance Criteria, `5`=Security Notes
- **Epic**: `1`=Overview, `2`=Milestones, `3`=Dependencies, `4`=Child Tickets,
  `5`=Security & Risk
- **Spike**: `1`=Objective, `2`=Experiment Plan, `3`=Backend Dependencies,
  `4`=Success Criteria, `5`=Repro Steps, `6`=Follow-up Stories

Omit if the rejection spans multiple sections or relates to BRIEF/CONTEXT rather
than the SPEC itself.

**Examples**:

```bash
/reject-spec HON-37116 --reason wrong-api-contracts
/reject-spec HON-37116 --reason wrong-architecture --section 1
/reject-spec HON-37116 --reason other --comments "Implementation Plan referenced a component that doesn't exist"
```

## Workflow

1. **Locate the spec file**: `docs/specs/$key/SPEC-$key*.md`

2. **Read existing frontmatter**: Extract `issueType`, `qualityScore`, `qualityBucket`,
   `workflowId` if present.

3. **Update Spec frontmatter** — add or update only these fields:

   ```yaml
   status: rejected
   rejectedAt: { ISO-8601 timestamp }
   rejectedReason: { reason-code }
   rejectedSection: { section-number | null }
   rejectedComments: { user-provided comments | null }
   ```

4. **Append to metrics log** (`docs/specs/METRICS.md`, create if absent — see
   `/accept-spec` for header format):

   ```markdown
   | {date} | $key | {issueType|unknown} | rejected | {reason} | {section|—} | {score|N/A} | {comments|—} | {workflowId|legacy} |
   ```

5. **Surface remediation guidance**:

   | Reason                | Suggested action                                                     | Guide to inspect                                                                       |
   | --------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
   | `wrong-requirements`  | Re-run `/create-specs $key`                                          | `.github/agents/jira-analyst.agent.md`                                                 |
   | `wrong-architecture`  | Re-run `/create-specs $key`                                          | `.github/agents/tech-researcher-story.agent.md`, `.github/skills/nx-patterns/SKILL.md` |
   | `wrong-api-contracts` | Re-run `/create-specs $key` — verify backend services are accessible | `.github/skills/specs-backend-validation-gate/SKILL.md`                                |
   | `missing-edge-cases`  | Re-run `/create-specs $key` — review ACs vs Jira                     | `.github/skills/specs-generation-story/SKILL.md`                                       |
   | `other`               | Review comments; run `/review-harness-health` if pattern recurs      | —                                                                                      |

6. **Confirm to user**:

   ```markdown
   ❌ Spec rejected: docs/specs/$key/SPEC-$key-\*.md
   Reason: {reason-code}{, Section {N}}
   Metrics recorded in docs/specs/METRICS.md
   Suggested action: {from table above}
   ```

## Error Handling

- Spec file not found → report expected path and stop.
- `--reason` not provided → stop and list valid reason codes.
- `--section` out of range for spec type → stop and explain valid values.
- `METRICS.md` cannot be written → report and stop.
