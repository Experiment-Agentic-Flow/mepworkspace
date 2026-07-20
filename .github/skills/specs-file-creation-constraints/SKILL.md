---
name: specs-file-creation-constraints
description: File creation policy for all Tech Researcher agents. Each agent may create exactly one file per workflow run — the Technical Context at docs/specs/{JIRA_KEY}/CONTEXT-{JIRA_KEY}.md. All other file creation and modification is prohibited.
---

# File Creation Constraints

**This agent is permitted to create exactly one file per workflow run:**

| Permitted path                                | Description                                  |
| --------------------------------------------- | -------------------------------------------- |
| `docs/specs/{JIRA_KEY}/CONTEXT-{JIRA_KEY}.md` | Technical Context — this agent's sole output |

**Prohibited**:

- ❌ Do NOT create any other files under `docs/specs/{JIRA_KEY}/` (no NOTES, DRAFT, RESEARCH, or PLAN files).
- ❌ Do NOT create, modify, or delete any files outside `docs/specs/`.
- ❌ Do NOT write intermediate or scratch files anywhere in the repository.
