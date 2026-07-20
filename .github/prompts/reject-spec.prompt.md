---
agent: 'agent'
tools: ['read/readFile', 'edit/editFiles', 'execute', 'search/fileSearch']
description: 'Mark a Spec document as rejected before or during implementation. Records the rejection reason to feed the Spec quality feedback loop.'
---

# Reject Spec

Mark a Spec document as rejected with a categorized reason, recording the rejection signal that feeds the spec quality feedback loop.

## Command Usage

```
/reject-spec <JIRA_KEY> --reason <reason-code> [--section <N>] [--comments "<optional notes>"]
```

**`--reason` codes**:

| Code                  | When to use                                                               |
| --------------------- | ------------------------------------------------------------------------- |
| `wrong-requirements`  | The spec misunderstood or misrepresented the Jira requirements            |
| `wrong-architecture`  | The technical approach contradicts existing architecture or Nx patterns   |
| `wrong-api-contracts` | Endpoint paths, DTO shapes, or service names were incorrect or fabricated |
| `missing-edge-cases`  | Important acceptance criteria or edge cases were omitted                  |
| `other`               | None of the above — add `--comments` to explain                           |

**`--section <N>` (optional)**: Pin the rejection to a specific SPEC section. Valid values by spec type:

**Story/Task/Bug** — `1`=Implementation Plan, `2`=Open Questions, `3`=Risks, `4`=Acceptance Criteria, `5`=Security Notes  
**Epic** — `1`=Overview, `2`=Milestones, `3`=Dependencies, `4`=Child Tickets, `5`=Security & Risk  
**Spike** — `1`=Objective, `2`=Experiment Plan, `3`=Backend Dependencies, `4`=Success Criteria, `5`=Repro Steps, `6`=Follow-up Stories

Omit if the rejection spans multiple sections, is unclear, or relates to the BRIEF/CONTEXT rather than the SPEC itself.

**Examples**:

```bash
/reject-spec HON-37116 --reason wrong-api-contracts
/reject-spec HON-37116 --reason wrong-architecture --section 1
/reject-spec HON-37116 --reason other --comments "Implementation Plan referenced a component that doesn't exist"
```

## Workflow

1. **Locate the spec file**: Find the spec at `docs/specs/{JIRA_KEY}/`. Accept the first file matching `SPEC-{JIRA_KEY}*.md` (i.e., `SPEC-{KEY}.md`, `SPEC-{KEY}-Epic.md`, or `SPEC-{KEY}-Spike.md`).

2. **Read existing frontmatter**: Extract current values of `issueType`, `qualityScore`, `qualityBucket` if present.

3. **Update Spec frontmatter**: Add or update the following fields in the YAML frontmatter block:

   ```yaml
   status: rejected
   rejectedAt: { ISO-8601 timestamp }
   rejectedReason: { reason-code }
   rejectedSection: { section-number | null }
   rejectedComments: { user-provided comments | null }
   ```

4. **Append to metrics log**: Add a row to `docs/specs/METRICS.md` (create the file if it does not exist):

   **METRICS.md format** (if creating for the first time):

   ```markdown
   # Spec Quality Metrics

   This file records spec acceptance/rejection signals as a proxy for spec quality ("Keep Rate").
   Rejection reasons help identify which workflow steps produce the most rework.

   | Date | Key | Type | Status | Reason | Section | Score | Comments | WorkflowId |
   | ---- | --- | ---- | ------ | ------ | ------- | ----- | -------- | ---------- |
   ```

   **Row to append**:

   ```
   | {date} | {JIRA_KEY} | {issueType | unknown} | rejected | {reason-code} | {section-number | —} | {qualityScore | N/A} | {comments | —} | {workflowId from spec frontmatter | legacy} |
   ```

5. **Surface remediation guidance** based on rejection reason:

   | Reason                | Suggested action                                                                        | Harness guide to inspect                                                               |
   | --------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
   | `wrong-requirements`  | Re-run `/create-specs {KEY}` — the Jira Analyst may have missed requirements            | `.github/agents/jira-analyst.agent.md`                                                 |
   | `wrong-architecture`  | Re-run `/create-specs {KEY}` — check Tech Researcher's scope-narrowing step             | `.github/agents/tech-researcher-story.agent.md`, `.github/skills/nx-patterns/SKILL.md` |
   | `wrong-api-contracts` | Re-run `/create-specs {KEY}` — ensure backend services are accessible for Swagger fetch | `.github/skills/specs-backend-validation-gate/SKILL.md`                                |
   | `missing-edge-cases`  | Re-run `/create-specs {KEY}` — review spec Acceptance Criteria against Jira ACs         | `.github/skills/specs-generation-story/SKILL.md`                                       |
   | `other`               | Review comments and decide whether to re-run or revise manually                         | Run `/review-harness-health` if pattern recurs                                         |

6. **Confirm to user**:
   ```
   ❌ Spec rejected: docs/specs/{JIRA_KEY}/SPEC-{JIRA_KEY}-*.md
   Reason: {reason-code}{, Section {N} | ""}
   Metrics recorded in docs/specs/METRICS.md
   Suggested action: {see table above}
   ```

## Error Handling

- If spec file not found: report the expected path and stop.
- If `--reason` is not provided: stop and list valid reason codes.
- If `--section` is provided but is out of range for the spec type: stop and explain valid values.
- If `docs/specs/METRICS.md` cannot be written: report and stop; do NOT silently skip the metrics entry.
- Do NOT modify any other part of the spec file — frontmatter fields only.
