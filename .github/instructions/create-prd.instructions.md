---
applyTo: '**/*'
description: 'AI-powered workflow for generating implementation-ready PRDs using a multi-agent approach'
---

# AI-Powered PRD Generation (Multi-Agent)

This workflow orchestrates a team of specialized AI agents to generate a Product Requirements Document (PRD) from a Jira ticket.

## Overview

The `/create-prd` command triggers a sequential workflow involving three specialized agents:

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

**Output**: Branch Name and URL.

### Step 5: Jira Update

**Action**:

1.  Attach the generated `PRD-{TicketKey}-Plan.md` to the Jira ticket using `mcp_atlassian`.
2.  Add a comment to the Jira ticket with a link to the feature branch and a summary of the action.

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

- **Do Not Prompt:** The PRD generation workflow MUST NOT prompt the user for interactive confirmation at any step. The system should proceed automatically with branch creation, committing, pushing, and attaching the PRD to Jira using the available tools.
- **Error Reporting:** If an operation cannot be completed non-interactively (for example, a merge conflict or missing credentials), the workflow MUST abort the operation and report a clear error message describing the problem and the manual steps required to resolve it. Under no circumstances should the system suspend and wait for an interactive confirmation.
- **Destructive Operations:** The workflow MUST NOT perform destructive git operations (force-push, reset --hard, etc.). If a destructive operation would be required, abort and surface the issue to the user with remediation guidance.

### Notes

- The Git Operator agent and any subagents invoked by this workflow should be implemented to run non-interactively and assume consent for the documented automated actions. They must still respect repository policies and abort on unsafe conditions.
