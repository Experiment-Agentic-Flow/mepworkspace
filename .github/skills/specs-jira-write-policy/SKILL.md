---
name: specs-jira-write-policy
description: Jira write operations policy for all Tech Researcher and Specs Writer agents. Agents may read Jira data but MUST NOT post comments, transition issues, or perform any write operations.
---

# Jira Write Operations Policy

**CRITICAL**: This agent MUST NOT post Jira comments, update Jira fields, or perform any Jira write operations.

**Allowed**:

- ✅ Read Jira data via Requirement Brief (passed from Jira Analyst)
- ✅ Call `jira_get-issue` and `jira_search-issues` to supplement ticket data (where the agent's tool list permits)
- ✅ Reference Jira issue keys in output
- ✅ Document findings in Technical Context Markdown file only

**Prohibited**:

- ❌ Do NOT post comments to Jira tickets
- ❌ Do NOT transition issue status
- ❌ Do NOT create new Jira issues
- ❌ Do NOT invoke Jira MCP write operations
