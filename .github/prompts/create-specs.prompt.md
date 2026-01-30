---
agent: 'agent'
tools: ['execute', 'read/readFile', 'search', 'azure-mcp/search', 'nx-mcp-server/*', 'bitbucket/search', 'mcp-atlassian/jira_add_comment', 'mcp-atlassian/jira_get_issue', 'mcp-atlassian/jira_update_issue', 'agent']
description: 'AI-powered workflow for generating implementation-ready Specs using a multi-agent approach'
---

# AI-Powered Specs Generation (Multi-Agent)

This workflow orchestrates a team of specialized AI agents to generate a Specification (Spec) from a Jira ticket.

## Required Output File Policy

For all issue types (Epic, Spike, Story, Task), only one file MUST be created in the root of the repository. No other files or folders are to be created by this workflow. All outputs must be consolidated into this single file.

## Non-Negotiable Epic/Spike Split

The split between Epic/Spike and other tasks is **Required** and **NOT negotiable**. This agent must strictly follow the routing and output conventions for Epics and Spikes as defined in the Specs workflow and related instructions. Any deviation is a validation failure.

## Overview

### Specs Creation Workflow Automation Summary

| Step | Description | Automation | User Confirmation Required? |
|------|-------------|------------|----------------------------|
| 1    | Requirement Analysis (Jira Analyst) | Fully automated | No |
| 2    | Technical Research (Tech Researcher) | Fully automated | No |
| 3    | Spec Generation (Specs Writer) | Fully automated | No |
| 4    | Git Operations (Git Operator) | External tool | Yes, if required by repo policy |
| 5    | Jira Update | External tool | Yes, if required by Jira policy |
| 6    | Validation (Angular Reviewer) | Fully automated | No |

> **Note:** Document generation steps (1–3, 6) are always non-interactive. Only external tool steps (4, 5) may require confirmation.

1.  **Jira Analyst** (`@jira-analyst`): Analyzes requirements from Jira ticket.
2.  **Route by Issue Type**: After Step 1, inspect `issueType` (from `issuetype.name`) and route accordingly:
    - `Epic` → Use specialized Epic agents: `tech-researcher-epic` → `specs-writer-epic`
    - `Spike` → Use specialized Spike agents: `tech-researcher-spike` → `specs-writer-spike`
    - All other types (`Story`, `Task`, etc.) → Use default agents: `tech-researcher` → `specs-writer`
3.  **Tech Researcher** (variant selected by routing): Plans technical implementation and produces Technical Context.
4.  **Specs Writer** (variant selected by routing): Synthesizes final Spec document.

### Workflow Flags & Options

Flags accepted by Git Operator / CLI invocation:

- `--push`: Skip confirmation and automatically push the created branch to remote. By default, user confirmation is required before pushing for all issue types.
- `--create-children`: For Epics only — opt-in to *prepare* a machine-readable list of suggested child issues in the Spec output. This workflow will NOT automatically create Jira issues. Creating child issues requires a separate, explicit Jira operation performed by a human or a dedicated `jira-operator` with appropriate permissions.
- `--dry-run`: Do not perform git or Jira writes; only generate Spec files locally and show planned actions.

Note: Specialized Epic/Spike agents produce different Spec templates and filename patterns (e.g., SPEC-{KEY}-Epic.md for Epics, SPEC-{KEY}-Spike.md for Spikes). The Git Operator uses `confirm` pushPolicy by default for all issue types:
- **All Issue Types (Epic/Spike/Story/Task)**: Default `confirm` — branch and commit are created locally, then user is prompted to confirm before pushing to remote. Use `--push` flag to skip confirmation and push automatically.

Important: The workflow MUST produce exactly one Spec file placed in the repository root (see "REQUIRED Output File Policy" above). The filename and Spec template are chosen based on `issueType` as described in the routing table above.

## Command Usage

```
/create-specs <JIRA_TICKET_KEY>
```

**Example**:

```
/create-specs HON-123
```

## Workflow Steps

### Step 1: Requirement Analysis (Jira Analyst)

**Agent**: [Jira Analyst](../agents/jira-analyst.agent.md)

**Action**:

1.  Adopt the persona and constraints defined in `jira-analyst.agent.md`.
2.  Fetch the Jira ticket details for the provided `<JIRA_TICKET_KEY>` using Jira REST API.
3.  **REQUIRED**: Extract and validate `issueType` from response (MUST be present in output)
4.  Generate a **Requirement Brief** with YAML frontmatter containing:
    ```yaml
    ---
    issueKey: {JIRA_KEY}
    issueType: Epic|Story|Task|Spike|Bug
    isEpic: true|false
    isSpike: true|false
    ---
    ```

**Output**: `Requirement Brief` (Markdown with YAML frontmatter)

**Validation**: If `issueType` is missing or invalid, STOP workflow and return error

---

### Step 1.5: Route Validation (BLOCKING)

**REQUIRED**: Before proceeding to Step 2, validate routing metadata:

1. **Parse Requirement Brief YAML frontmatter**
2. **Extract `issueType` field**
3. **Validate**: issueType must be one of: Epic, Story, Task, Spike, Bug
4. **If validation fails**:
   - STOP workflow
   - Output error: "Cannot route workflow - issueType missing or invalid"
   - Request user to verify Jira ticket or re-run Jira Analyst
5. **If validation passes**: Proceed to Step 2 with confirmed issueType

---

### Step 2: Technical Research (Tech Researcher)

**Agent**: Route based on validated `issueType` from Step 1.5:
- `issueType: Epic` → [Tech Researcher (Epic)](../agents/tech-researcher-epic.agent.md)
- `issueType: Spike` → [Tech Researcher (Spike)](../agents/tech-researcher-spike.agent.md)
- All other types → [Tech Researcher](../agents/tech-researcher.agent.md)

**Action**:

1.  Adopt the persona and constraints defined in `tech-researcher.agent.md`.
2.  Use the **Requirement Brief** from Step 1 as input.
3.  **REQUIRED**: Use `nx_mcp` tools to analyze the monorepo structure and dependencies.
4.  Explore the codebase to identify impacted components, necessary changes, and risks.
5.  Invoke the workspace "Plan Agent" to produce a structured implementation plan and task breakdown.
6.  Generate a **Technical Context** that includes the Plan Agent output.

**Output**: `Technical Context` (Markdown)

### Step 3: Spec Generation (Specs Writer)

**Agent**: [Specs Writer](../agents/specs-writer.agent.md) (variant based on routing)

**Action**:

1.  Adopt the persona and constraints defined in `specs-writer.agent.md`.
2.  Use both the **Requirement Brief** and **Technical Context** from Steps 1 & 2.
3.  Synthesize a comprehensive Specification (Spec).
4.  Apply Angular 20+ patterns and Nx layering conventions from workspace guidelines.
5.  Validate Spec structure, completeness, and alignment with standards.

**Output**: `SPEC-{JIRA_KEY}-{Type}.md` (where Type = Plan, Epic, or Spike based on routing)

### Step 4: Git Operations (Git Operator)

**Agent**: [Git Operator](../agents/git-operator.agent.md)

**Action**:

1.  Create a feature branch from `develop` using naming convention:
    - Feature: `feature/{JIRA_KEY}`
    - Bugfix: `bugfix/{JIRA_KEY}`
2.  Commit the Spec file locally with conventional commit message.
3.  **Default behavior**: Prompt user to confirm before pushing to remote.
4.  **With `--push` flag**: Skip confirmation and push automatically.
5.  Return branch URL and commit hash.

**Output**: Local branch + remote branch (if pushed)

### Step 5: Jira Update (External Tool)

**Agent**: [Jira Operator](../agents/jira-analyst.agent.md) (optional, if Jira permissions available)

**Action**:

1.  Attach the Spec file to the Jira ticket.
2.  Add a comment with quality metrics, branch link, and complexity estimate.
3.  Transition ticket to "In Design" or similar workflow status (configurable).

**Output**: Jira comment + attachment

### Step 6: Validation (Angular Reviewer)

**Agent**: [Angular Reviewer](../agents/angular-reviewer.agent.md)

**Action**:

1.  Scan generated Spec for architectural violations (Nx layering, boundary rules).
2.  Check implementation steps align with Angular 20+ best practices.
3.  Validate security recommendations (XSS prevention, auth patterns, token handling).
4.  Assess testing strategy completeness.
5.  Compute overall quality score.

**Output**: Validation report (embedded in Spec or returned as separate summary)

## Notes on Routing

**Routing is MANDATORY and VALIDATED** at Step 1.5:
- `issueType` field MUST be present in Requirement Brief YAML frontmatter
- Workflow will STOP if `issueType` is missing or invalid
- Agent routing is automatic based on validated `issueType` value

**Epic routing** (`issueType: Epic`):
- Uses `tech-researcher-epic` to identify child stories and epics
- Uses `specs-writer-epic` to generate Epic roadmap with milestones
- Filename: `SPEC-{JIRA_KEY}-Epic.md`
- Optional `--create-children` flag to include machine-readable child ticket list

**Spike routing** (`issueType: Spike`):
- Uses `tech-researcher-spike` to plan investigation approach
- Uses `specs-writer-spike` to generate spike research document
- Filename: `SPEC-{JIRA_KEY}-Spike.md`

**Story/Task routing** (all other types):
- Uses `tech-researcher` for standard technical planning
- Uses `specs-writer` for standard Spec template
- Filename: `SPEC-{JIRA_KEY}-Plan.md`

## Validation Gates (Swagger-required)

- Technical Context must declare `Backend services required: Yes/No` near the top and, when **Yes**, must include real Swagger/OpenAPI URLs and evidence in the Backend Service Dependencies section; missing Swagger evidence is a validation failure and should be flagged as a blocker.
- Specs must echo the same declaration (`Backend services required: Yes/No`) and, when **Yes**, reference the Swagger URLs inside the Backend Service Dependencies section.
- When `Backend services required: No`, state this explicitly in both Technical Context and Spec and note that no backend section is needed beyond the declaration.
- Angular Reviewer should fail validation if the declaration or Swagger references are absent when backend work exists.

## Workspace Policy References

- See `.github/instructions/nx.instructions.md` for Nx layering and naming conventions
- See `.github/instructions/security.instructions.md` for security checklist
- See `.github/agents/` for individual agent definitions
