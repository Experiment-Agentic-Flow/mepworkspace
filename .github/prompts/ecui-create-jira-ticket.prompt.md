---
description: 'Create a Jira ticket in MEPTW for the ECUI team (MEP - Atom)'
tools: ['etools/jira_create-issue', 'etools/jira_search-issues', 'etools/jira_get-board-sprints']
argument-hint: '<title> [--description "<description>"]'
---

# Create ECUI Jira Ticket

Create a Jira ticket in the **MEPTW** project, assigned to team **MEP - Atom**.

## Context Guard

Before proceeding, verify that the user's active file or working context is under `apps/ecui/` or `libs/ecui/`.
If the active file is NOT under one of these paths, **stop** and inform the user:

> This prompt is intended for ECUI tasks only. Your active file is not under `apps/ecui/` or `libs/ecui/`.
> If you still want to create a task for the ECUI team, please confirm explicitly.

## Pre-filled Jira Fields

Use these values automatically — do NOT ask the user for them:

| Field   | Value        |
| ------- | ------------ |
| Project | `MEPTW`      |
| Team    | `MEP - Atom` |

## Workflow

### Step 1 — Parse user input

Extract `<title>` and `<description>` from the user's message. The typical format is:

```
Create a jira task with the following title: <title> and description <description>
```

If `<description>` is missing, ask the user for it.

### Step 2 — Suggest issue type

Analyze the title and description to infer the most appropriate Jira issue type. Use these heuristics:

| Indicator                                                                      | Suggested Type |
| ------------------------------------------------------------------------------ | -------------- |
| Refactoring, cleanup, deprecation, migration, upgrade, tech debt, code quality | `Tech Debt`    |
| New feature, user-facing behavior, user story, "as a user"                     | `Story`        |
| Crash, regression, broken, error, incorrect behavior, not working              | `Bug`          |
| Research, investigation, spike, POC, proof of concept, evaluate                | `Spike`        |
| Broad initiative, multiple stories, phased rollout                             | `Epic`         |
| General work, chore, configuration, CI/CD, pipeline                            | `Task`         |

Present the suggestion to the user:

> Based on the title and description, this looks like a **`<suggested type>`**. Use this type, or would you prefer a different one?

Wait for the user to confirm or override before continuing.

### Step 3 — Fetch available sprints

1. Get the sprints for project MEPTW / team MEP - Atom:
   - Use `jira_get-board-sprints` with project key `MEPTW` (or search for the MEP - Atom board) and board id 3588 (adjust if needed).
2. Present the sprint list to the user and ask them to pick one.

If sprint tools are unavailable, ask the user to type the sprint name or ID manually.

### Step 4 — Confirm before creating

Show a summary to the user for confirmation:

```
Project:     MEPTW
Type:        <confirmed type>
Team:        MEP - Atom
Title:       <title>
Description: <description>
Sprint:      <selected sprint>
```

Ask: **"Create this ticket? (yes/no)"**

### Step 5 — Create the issue

Use `jira_create-issue` with:

- `project`: `MEPTW`
- `issuetype`: the confirmed issue type
- `summary`: the title from the user
- `description`: the description from the user
- `team`: `MEP - Atom` (custom field — adjust field ID as needed)
- `sprint`: the selected sprint ID

### Step 6 — Report result

On success, display:

- Issue key (e.g., `MEPTW-1234`)
- Direct link to the issue
- Sprint assignment confirmation

On failure, display the error and suggest the user create the task manually with the pre-filled values.

## Error Handling

- If any `etools/jira_*` tool is unavailable or fails, output the fully composed task details so the user can create it manually in Jira.
- Never fabricate a Jira issue key or URL.
