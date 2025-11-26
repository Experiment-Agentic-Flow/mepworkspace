---
applyTo: '**/*'
description: 'AI-powered workflow for generating implementation-ready PRDs using a multi-agent approach'
---

# AI-Powered PRD Generation (Multi-Agent)

This workflow orchestrates a team of specialized AI agents to generate a Product Requirements Document (PRD) from a Jira ticket.


## Overview

### PRD Creation Workflow Automation Summary

| Step | Description | Automation | User Confirmation Required? |
|------|-------------|------------|----------------------------|
| 1    | Requirement Analysis (Jira Analyst) | Fully automated | No |
| 2    | Technical Research (Tech Researcher) | Fully automated | No |
| 3    | PRD Generation (PRD Writer) | Fully automated | No |
| 4    | Git Operations (Git Operator) | External tool | Yes, if required by repo policy |
| 5    | Jira Update | External tool | Yes, if required by Jira policy |
| 6    | Validation (Angular Reviewer) | Fully automated | No |

> **Note:** Document generation steps (1–3, 6) are always non-interactive. Only external tool steps (4, 5) may require confirmation.

1.  **Jira Analyst** (`@jira-analyst`): Analyzes requirements.
2.  **Tech Researcher** (`@tech-researcher`): Plans technical implementation.
3.  **PRD Writer** (`@prd-writer`): Synthesizes the final document.

## Command Usage

```
/create-prd <JIRA_TICKET_KEY>
```

**Example**:

```
/create-prd HON-123
```

## Workflow Steps

### Step 1: Requirement Analysis (Jira Analyst)

**Agent**: [Jira Analyst](../agents/jira-analyst.agent.md)

**Action**:

1.  Adopt the persona and constraints defined in `jira-analyst.agent.md`.
2.  Fetch the Jira ticket details for the provided `<JIRA_TICKET_KEY>` using `mcp_atlassian`.
3.  Generate a **Requirement Brief**.

**Output**: `Requirement Brief` (Markdown)

---

### Step 2: Technical Research (Tech Researcher)

**Agent**: [Tech Researcher](../agents/tech-researcher.agent.md)

**Action**:

1.  Adopt the persona and constraints defined in `tech-researcher.agent.md`.
2.  Use the **Requirement Brief** from Step 1 as input.
3.  **MANDATORY**: Use `nx_mcp` tools to analyze the monorepo structure and dependencies.
4.  Explore the codebase to identify impacted components, necessary changes, and risks.
5.  Invoke the workspace "Plan Agent" (for example via `runSubagent`) to produce a structured implementation plan and task breakdown, and include the Plan Agent's output verbatim in the generated Technical Context under a "Plan Agent Output" subsection.
6.  Generate a **Technical Context** that includes the Plan Agent output.

**Output**: `Technical Context` (Markdown)

---

### Step 3: PRD Generation (PRD Writer)

**Agent**: [PRD Writer](../agents/prd-writer.agent.md)

**Action**:

1.  Adopt the persona and constraints defined in `prd-writer.agent.md`.
2.  Use the **Requirement Brief** (Step 1) and **Technical Context** (Step 2) as inputs.
3.  Synthesize the information into a formal **PRD**.
4.  Save the output as `PRD-{TicketKey}-Plan.md`.

**Output**: `PRD-{TicketKey}-Plan.md` (File)

---


### Step 4: Git Operations (Git Operator)

**Agent**: [Git Operator](../agents/git-operator.agent.md)

**Action**:

1.  Adopt the persona and constraints defined in `git-operator.agent.md`.
2.  Invoke the agent with:
    - Ticket ID: `<JIRA_TICKET_KEY>`
    - File: `PRD-{TicketKey}-Plan.md`
3.  The agent will handle branch creation (`feature/{TicketKey}`), commit, and push using available **git tools**.
4.  **User confirmation may be required** if repository or organizational policy mandates it for git operations.

**Output**: Branch Name and URL.


### Step 5: Jira Update

**Action**:

1.  Attach the generated `PRD-{TicketKey}-Plan.md` to the Jira ticket using `mcp_atlassian`.
2.  Add a comment to the Jira ticket with a link to the feature branch and a summary of the action.
3.  **User confirmation may be required** if Jira policy mandates it for updates or attachments.

---

### Step 6: Validation

**Agent**: [Angular Reviewer](../agents/angular-reviewer.agent.md)

**Action**:

1.  Run `/review PRD-{TicketKey}-Plan.md` to validate the quality of the generated PRD.
2.  If critical issues are found, flag them for user review.

## Error Handling

- If **Jira Analyst** fails to find the ticket, abort and ask user to check the ID.
- If **Tech Researcher** cannot find referenced files, note this in the Technical Context.
- If **Git/Jira** operations fail, provide manual instructions to the user.


## User Interaction Policy

- **No Confirmation for PRD Generation:** The PRD creation workflow is fully automated and MUST NOT prompt the user for confirmation during document generation steps (Steps 1–3).
- **Confirmation for External Tools:** User confirmation MAY be required only when using external tools (e.g., git operations, Jira updates) in Steps 4 and 5. These steps should clearly indicate if confirmation is needed.
- **Error Reporting:** If an external tool operation cannot be completed non-interactively (e.g., merge conflict, missing credentials), the workflow MUST abort and report a clear error message describing the problem and manual steps to resolve it. Never prompt during document generation.
- **Destructive Operations:** The workflow MUST NOT perform destructive git operations (force-push, reset --hard, etc.). If a destructive operation would be required, abort and surface the issue to the user with remediation guidance.


### Notes

- The Git Operator agent and any subagents invoked by this workflow should be implemented to run non-interactively and assume consent for the documented automated actions. For steps involving external tools, user confirmation may be requested if required by repository or organizational policy. All document generation steps remain fully automated.
