---
name: Spec Section - Epic Child Tickets
description: Template for Epic Spec Suggested Child Tickets section
---

# 4. Suggested Child Tickets

**IMPORTANT**: This is a machine-readable suggestion list. Creating actual Jira issues requires explicit human or `jira-operator` action. Do NOT automatically create issues.

**Format**: Each child ticket includes title, description, acceptance criteria, effort estimate, and labels for Jira creation.

| # | Title | Description | Acceptance Criteria | Effort | Labels |
| --- | ------- | ------------- | ------------------- | -------- | -------- |
| 1 | `{FR-ID}`: {Component Title} | {1-2 line purpose} | -Criterion 1 \r\n-Criterion 2 | {5\|8\|13\|21} | `type:feature`, `domain:{domain}` |
| 2 | `{FR-ID}`: {Another Component} | {Purpose} | -Criterion 1 \r\n -Criterion 2 | {points} | `type:feature`, `domain:{domain}` |

**Child Ticket Template**:

Each child ticket should be created as:

- **Issue Type**: Story or Task (depending on nature)
- **Project**: Same project as Epic
- **Parent**: {JIRA_KEY} (the Epic)
- **Summary**: {Matching table title above}
- **Description**: {Matching description above}
- **Acceptance Criteria**: {Listed as checkboxes}
- **Story Points**: {Effort estimate}
- **Labels**: {domain:*, type:*, scope:lib}
- **Components**: {Relevant MEP components}

**Example**:

```markdown
FR-123: Implement Export Parallelization
Parent: EP-456 (Epic)
Acceptance Criteria:
  - [ ] Parallel chunk processing reduces export time by 50%
  - [ ] Handles errors in individual chunks gracefully
  - [ ] Sample dataset exports complete within 2 minutes
Story Points: 13
Labels: domain:hcui, type:feature, scope:lib
```

## 5. Security & Risk Summary

**Security Considerations for Epic**:

- New authentication/authorization logic: {describe}
- Sensitive data handling across stories: {describe}
- API security changes: {describe}
- Third-party integration risks: {describe}

**Top Risks**:

1. {Risk}: {Description} → **Mitigation**: {Strategy}
2. {Risk}: {Description} → **Mitigation**: {Strategy}
3. {Risk}: {Description} → **Mitigation**: {Strategy}

**Rollout Strategy**:

- Feature flags: {Which feature flags guard new functionality}
- Incremental rollout: {Phased approach for deployment}
- Backwards compatibility: {Breaking changes or migration path}
- Monitoring & alerts: {What metrics indicate success/failure}
