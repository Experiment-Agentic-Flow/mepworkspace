---
name: specs-workflow-routing
description: Canonical routing, filename mapping, and artifact naming for Specs workflow.
---

# Specs Workflow Routing and Artifacts

Use this skill as the single source of truth for issue-type routing and naming in the Specs workflow.

## Routing Matrix

Each issue type routes to a dedicated, focused agent pair. The orchestrator reads this matrix during the ROUTE step to populate `routing.techResearcherAgent` and `routing.specsWriterAgent` in workflow state.

| Issue Type       | Tech Researcher           | Specs Writer           | Spec Filename         |
| ---------------- | ------------------------- | ---------------------- | --------------------- |
| `Epic`           | `Tech Researcher (Epic)`  | `Specs Writer (Epic)`  | `SPEC-{KEY}-Epic.md`  |
| `Spike`          | `Tech Researcher (Spike)` | `Specs Writer (Spike)` | `SPEC-{KEY}-Spike.md` |
| `Story`          | `Tech Researcher (Story)` | `Specs Writer (Story)` | `SPEC-{KEY}.md`       |
| `Task`           | `Tech Researcher (Story)` | `Specs Writer (Story)` | `SPEC-{KEY}.md`       |
| `Bug`            | `Tech Researcher (Story)` | `Specs Writer (Story)` | `SPEC-{KEY}.md`       |
| `Regression Bug` | `Tech Researcher (Story)` | `Specs Writer (Story)` | `SPEC-{KEY}.md`       |

## Artifact Naming

| Artifact          | Filename Pattern                                                            | Location                 | Producer          |
| ----------------- | --------------------------------------------------------------------------- | ------------------------ | ----------------- |
| Requirement Brief | `BRIEF-{JIRA_KEY}.md`                                                       | `docs/specs/{JIRA_KEY}/` | `Jira Analyst`    |
| Technical Context | `CONTEXT-{JIRA_KEY}.md`                                                     | `docs/specs/{JIRA_KEY}/` | `Tech Researcher` |
| Spec              | `SPEC-{JIRA_KEY}.md` (Story/Task/Bug) or `SPEC-{JIRA_KEY}-{Epic\|Spike}.md` | `docs/specs/{JIRA_KEY}/` | `Specs Writer`    |

## SPEC Frontmatter Schema

Every SPEC document MUST begin with a YAML frontmatter block. This is the canonical field set — implementation-workflow-orchestrator, spec-reviewer, accept-spec, reject-spec, feedback-spec, and git-operator all read from this block.

```yaml
---
issueKey: {JIRA_KEY}
issueType: Epic | Story | Task | Spike | Bug | Regression Bug
title: {1-sentence goal}
complexity: Low | Medium | High | Very High
backendValidationOverride: true | false
# Fields below are written by the Specs Workflow Orchestrator after VALIDATE:
qualityScore: {0-100 | null}
qualityBucket: proceed | iterate | abort | null
failedImportantGates: [] | [list-of-gate-names]
status: accepted | rejected | pending
---
```

Writer-stamped fields (at file creation): `issueKey`, `issueType`, `title`, `complexity`, `backendValidationOverride`.
Orchestrator-written fields (post-VALIDATE): `qualityScore`, `qualityBucket`, `failedImportantGates`, `status`.

The `backendValidationOverride` field is also the canonical location for the override decision; see `specs-backend-validation-gate/SKILL.md`.

## Policy

- All three artifacts (BRIEF, CONTEXT, SPEC) are created in `docs/specs/{JIRA_KEY}/`. The directory is created automatically by the file-creation tool (`edit/createFile`).
- Orchestrator, writer, prompts, and helper docs should reference this skill instead of duplicating mapping tables.
- If mappings change, update this skill first.
