---
name: specs-generation-epic
description: Compact section templates for Epic Spec documents. 5-section format: Overview, Milestones & Timeline, Dependencies & Impacted Areas, Suggested Child Tickets, Security & Risk Summary.
---

# Specs Generation — Epic

Compact section templates for Epic Spec documents. An Epic Spec is strategic — "what to achieve by when" — not an implementation guide.

Spec filename: `SPEC-{JIRA_KEY}-Epic.md`

Every Epic Spec MUST begin with a YAML frontmatter block (see schema in `specs-workflow-routing/SKILL.md`):

```yaml
---
issueKey: { JIRA_KEY }
issueType: Epic
title: { High-level objective }
complexity: XS | S | M | L | XL
backendValidationOverride: false
qualityScore: null
qualityBucket: null
failedImportantGates: []
status: pending
---
```

---

## Section Reference

| #   | Section                       | Required fields                                                                              | Gate                                   |
| --- | ----------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | Overview                      | Jira Ticket, Epic Goal, Business Value, Success Criteria, Priority, Stakeholders, Complexity | Success criteria measurable            |
| 2   | Milestones & Timeline         | ≥1 milestone with Target Date + testable Acceptance Criteria                                 | Milestones are demo-able or measurable |
| 3   | Dependencies & Impacted Areas | Affected apps, Nx library list (with layer types), Impacted Teams, External Dependencies     | All layer types noted                  |
| 4   | Suggested Child Tickets       | Table: Title, Description, Acceptance Criteria, Effort, Labels                               | All `epicChildren` from BRIEF covered  |
| 5   | Security & Risk Summary       | Security considerations, Top Risks (≤5), Rollout Strategy                                    | ≥1 risk with mitigation                |

---

## Section 1 — Overview

```markdown
## 1. Overview

- **Jira Ticket**: {JIRA_KEY}
- **Epic Goal**: {High-level objective}
- **Business Value**: {What problems this solves}
- **Success Criteria**: {Measurable outcomes}
- **Priority**: {Business priority}
- **Stakeholders**: {Teams/roles}
- **Estimated Complexity**: XS | S | M | L | XL
```

---

## Section 2 — Milestones & Timeline

```markdown
## 2. Milestones & Timeline

1. **{Milestone Name}** — {description}
   - Target Date: {Sprint N or date}
   - Acceptance Criteria:
     - [ ] {Specific, testable criterion}
```

---

## Section 3 — Dependencies & Impacted Areas

```markdown
## 3. Dependencies & Impacted Areas

**Affected Applications**: `apps/{app-name}` — {reason}

**Affected Libraries**:

- `libs/{domain}/{feature}/feature` — {reason}
- `libs/{domain}/{feature}/data-access` — {reason}

**Impacted Teams**: {Team}: {Responsibility}

**External Dependencies**: {Third-party services, breaking changes}
```

---

## Section 4 — Suggested Child Tickets

**IMPORTANT**: Suggestion list only. Creating Jira issues requires explicit human action.

```markdown
## 4. Suggested Child Tickets

| #   | Title              | Description        | Acceptance Criteria | Effort         | Labels                            |
| --- | ------------------ | ------------------ | ------------------- | -------------- | --------------------------------- |
| 1   | `{FR-ID}`: {Title} | {1-2 line purpose} | - Criterion 1       | {5\|8\|13\|21} | `type:feature`, `domain:{domain}` |
```

Child ticket fields: Issue Type (Story/Task), Parent: `{JIRA_KEY}`, Story Points, Labels (`domain:*`, `type:*`, `scope:lib`).

---

## Section 5 — Security & Risk Summary

```markdown
## 5. Security & Risk Summary

**Security Considerations**: {Auth changes, sensitive data, API security, third-party risks}

**Top Risks**:

1. {Risk}: {Description} → Mitigation: {Strategy}

**Rollout Strategy**:

- Feature flags: {Which flags guard new functionality}
- Breaking changes: {Migration path if any}
- Monitoring: {Key metrics}
```
