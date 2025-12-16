---
applyTo: '**/*'
description: 'AI-powered workflow for generating implementation-ready PRDs using a multi-agent approach'
---

# AI-Powered PRD Generation (Multi-Agent)

This workflow orchestrates a team of specialized AI agents to generate a Product Requirements Document (PRD) from a Jira ticket.

## Mandatory Output File Policy

For all issue types (Epic, Spike, Story, Task), only one file MUST be created in the root of the repository. No other files or folders are to be created by this workflow. All outputs must be consolidated into this single file.

## Non-Negotiable Epic/Spike Split

The split between Epic/Spike and other tasks is **MANDATORY** and **NOT negotiable**. This agent must strictly follow the routing and output conventions for Epics and Spikes as defined in the PRD workflow and related instructions. Any deviation is a validation failure.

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

1.  **Jira Analyst** (`@jira-analyst`): Analyzes requirements from Jira ticket.
2.  **Route by Issue Type**: After Step 1, inspect `issueType` (from `issuetype.name`) and route accordingly:
    - `Epic` → Use specialized Epic agents: `tech-researcher-epic` → `prd-writer-epic`
    - `Spike` → Use specialized Spike agents: `tech-researcher-spike` → `prd-writer-spike`
    - All other types (`Story`, `Task`, etc.) → Use default agents: `tech-researcher` → `prd-writer`
3.  **Tech Researcher** (variant selected by routing): Plans technical implementation and produces Technical Context.
4.  **PRD Writer** (variant selected by routing): Synthesizes final PRD document.

### Workflow Flags & Options

Flags accepted by Git Operator / CLI invocation:

- `--push`: Skip confirmation and automatically push the created branch to remote. By default, user confirmation is required before pushing for all issue types.
- `--create-children`: For Epics only — opt-in to *prepare* a machine-readable list of suggested child issues in the PRD output. This workflow will NOT automatically create Jira issues. Creating child issues requires a separate, explicit Jira operation performed by a human or a dedicated `jira-operator` with appropriate permissions.
- `--dry-run`: Do not perform git or Jira writes; only generate PRD files locally and show planned actions.

Note: Specialized Epic/Spike agents produce different PRD templates and filename patterns (e.g., PRD-{KEY}-Epic.md for Epics, PRD-{KEY}-Spike.md for Spikes). The Git Operator uses `confirm` pushPolicy by default for all issue types:
- **All Issue Types (Epic/Spike/Story/Task)**: Default `confirm` — branch and commit are created locally, then user is prompted to confirm before pushing to remote. Use `--push` flag to skip confirmation and push automatically.

Important: The workflow MUST produce exactly one PRD file placed in the repository root (see "Mandatory Output File Policy" above). The filename and PRD template are chosen based on `issueType` as described in the routing table above.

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
2.  Fetch the Jira ticket details for the provided `<JIRA_TICKET_KEY>` using Jira REST API (see jira-analyst.agent.md for implementation details).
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
4.  Save the output as a single file in the repository root. The filename MUST follow the routing rules below (exact naming is required to keep downstream automation deterministic):

    - If `issueType` is `Epic`: save as `PRD-{TicketKey}-Epic.md` (use the Epic template and include an optional machine-readable suggested-children section when `--create-children` is provided).
    - If `issueType` is `Spike`: save as `PRD-{TicketKey}-Spike.md` (timeboxed research/experiment report template).
    - For all other types (`Story`, `Task`, etc.): save as `PRD-{TicketKey}-Plan.md`.

**Output**: single PRD file placed in repository root (filename varies by `issueType` as described above)

---


### Step 4: Git Operations (Git Operator)

**Agent**: [Git Operator](../agents/git-operator.agent.md)

**Action**:

1.  Adopt the persona and constraints defined in `git-operator.agent.md`.
2.  Invoke the agent with:
    - Ticket ID: `<JIRA_TICKET_KEY>`
    - File: the PRD file created above (filename chosen by the PRD writer based on `issueType`)
3.  The agent will handle branch creation (`feature/{TicketKey}`), commit, and push using available **git tools**.
4.  **User confirmation may be required** if repository or organizational policy mandates it for git operations.

**Output**: Branch Name and URL.


### Step 5: Jira Update

**Action**:

1.  **Request user confirmation** before performing any Jira operations. Present a summary of planned actions:
    - Attachment: PRD file to be attached (filename and path)
    - Comment: Summary of content to be added (branch URL, PRD summary, quality metrics)
2.  If user confirms, proceed with Jira operations using `mcp-atlassian` tools:
    - Attach the generated PRD file (the single file created in the repo root; filename depends on `issueType`)
    - Add a comment to the Jira ticket with a link to the feature branch and a summary of the action
3.  If user declines, skip Jira updates and provide manual instructions for attaching the PRD and adding comments.

**Note**: All Jira operations use the `mcp-atlassian` MCP server. Ensure the MCP server is properly configured before running this workflow. User confirmation is **always required** for Jira updates (attachments and comments).

Prerequisite: The Jira agent requires the `mcp-atlassian` server to be running. See https://github.com/sooperset/mcp-atlassian/.

- Start locally via Docker:

    ```bash
    docker run --rm -i -p 9000:9000 --env-file ~/.mcp-atlassian.env \
        ghcr.io/sooperset/mcp-atlassian:0.11.9 \
        --transport streamable-http --port 9000 -v
    ```

- Configure VS Code MCP client (`.vscode/mcp.json`) with only this server entry:

    ```jsonc
    "mcp-atlassian": {
        "url": "http://localhost:9000/mcp/"
    }
    ```

---

### Step 6: Validation

**Agent**: [Angular Reviewer](../agents/angular-reviewer.agent.md)

**Action**:

1.  Run `/review <PRD_FILENAME>` (for example `/review PRD-{TicketKey}-Plan.md` or `/review PRD-{TicketKey}-Spike.md` depending on `issueType`) to validate the quality of the generated PRD.
2.  If critical issues are found, flag them for user review.

## Error Handling

- If **Jira Analyst** fails to find the ticket, abort and ask user to check the ID.
- If **Tech Researcher** cannot find referenced files, note this in the Technical Context.
- If **Git/Jira** operations fail, provide manual instructions to the user.

## Testing & Validation Strategy

### Validation Approach

The PRD generation workflow includes multiple validation checkpoints to ensure quality and correctness:

1. **Jira Analyst Validation**: Verifies ticket exists, extracts required fields (summary, description, acceptance criteria), and ensures issue type is properly identified.
2. **Tech Researcher Validation**: Confirms Nx project structure is correctly analyzed, affected components are identified, and Plan Agent output is successfully integrated.
3. **PRD Writer Quality Gates**: Enforces mandatory sections (Security Analysis, Testing Strategy, Acceptance Criteria) and checks for testable criteria.
4. **Angular Reviewer Validation** (Step 6): Runs automated quality checks on generated PRD, scoring completeness, technical accuracy, architecture compliance, security, and testing coverage.

### Testing Recommendations

To ensure the agent workflow behaves as expected and prevents regressions:

**Golden Test Cases**: Create a suite of reference Jira tickets with known characteristics:
- `TEST-EPIC-001`: Sample Epic with child stories (tests Epic routing, suggested children generation)
- `TEST-SPIKE-001`: Research spike (tests Spike routing, timebox validation, local-only pushPolicy)
- `TEST-STORY-001`: Standard user story (tests default routing, NgRx state management planning)
- `TEST-STORY-002`: UI-only component story (tests signals over NgRx, standalone component patterns)
- `TEST-SECURITY-001`: Feature with sensitive data handling (tests Security Analysis section completeness)

**Expected Outputs**: For each golden test case, maintain reference PRD files showing:
- Correct filename pattern (`PRD-{KEY}-{Type}.md`)
- Required sections present and properly populated
- Appropriate technical recommendations (signals vs NgRx, library structure, security mitigations)
- Quality score thresholds met (≥80 for production-ready)

**Validation Checks**:
- **Structure**: PRD contains all mandatory sections from the template
- **Content**: Security threats identified and mitigations proposed for each test scenario
- **Routing**: Correct agent variant selected based on issue type (Epic/Spike/Story)
- **pushPolicy**: Spike branches created locally unless `--push` flag provided
- **Quality Score**: Angular Reviewer scoring aligns with expected ranges for each test case

**Regression Prevention**:
- Document breaking changes to agent templates or instructions
- Re-run golden tests when modifying agent files or PRD templates
- Track quality score trends across test runs to detect degradation

**Manual Review Triggers**:
- Any PRD with quality score <60 requires human review before acceptance
- Security Analysis section with <3 identified threats for features handling user input
- Missing Plan Agent output in Technical Context
- Architectural violations flagged by Angular Reviewer

### Continuous Improvement

- Collect feedback on generated PRDs from developers during implementation
- Track time-to-implementation metrics to measure PRD quality impact
- Maintain a changelog of agent template modifications with rationale
- Periodically audit PRD quality scores and adjust templates/prompts as needed

## User Interaction Policy

- **No Confirmation for PRD Generation:** The PRD creation workflow is fully automated and MUST NOT prompt the user for confirmation during document generation steps (Steps 1–3).
- **Required Confirmation for External Operations:** User confirmation is **always required** for:
  - **Git Push Operations (Step 4)**: After branch creation and local commit, user must confirm before pushing to remote (unless `--push` flag is provided to skip confirmation)
  - **Jira Updates (Step 5)**: Before adding attachments or comments to Jira tickets, user must review and confirm the planned actions
- **Error Reporting:** If an external tool operation cannot be completed non-interactively (e.g., merge conflict, missing credentials), the workflow MUST abort and report a clear error message describing the problem and manual steps to resolve it. Never prompt during document generation.
- **Destructive Operations:** The workflow MUST NOT perform destructive git operations (force-push, reset --hard, etc.). If a destructive operation would be required, abort and surface the issue to the user with remediation guidance.


### Notes

- The Git Operator agent and any subagents invoked by this workflow should be implemented to run non-interactively and assume consent for the documented automated actions. For steps involving external tools, user confirmation may be requested if required by repository or organizational policy. All document generation steps remain fully automated.
