---
agent: 'Manual TestCase Generator'
tools:
  [
    'vscode',
    'etools/jira_get-issue',
    'etools/jira_search-issues',
    'etools/jira_create-issue',
    'etools/jira_add-comment',
    'etools/jira_transition-issue',
  ]
description: 'Generate QA test cases for all stories in a Jira epic — opens mode selection menu (A/B/C/D/F/H/X)'
argument-hint: '<EPIC_KEY>'
---

# Epic Test Cases — Mode Selection

Generate QA test cases for all stories in a Jira epic. Opens the full mode selection menu.

## Command Usage

```
/epic-testcase <EPIC_KEY>
```

**Examples:**

```
/epic-testcase HON-37642
/epic-testcase HON-99999
/epic-testcase HON-37642 --excel
```

## What Happens

1. Fetches the epic and all its stories from Jira
2. Announces: epic name, story count, status breakdown (e.g. "To Do: 8, In Progress: 3, Done: 5")
3. Shows the **mode selection menu** — you pick one:

```
[A] Process ALL stories + Consolidated + Preprod
[B] Process ALL stories (individual files only)
[C] Consolidated + Preprod only (no per-story Jira writes)
[D] Manual selection — you pick which stories to process
[F] Filter by Jira status
[H] Help — detailed mode descriptions
[X] Cancel
```

4. For modes with Jira writes (A, B, D, F): asks **once upfront** how to handle Jira for all stories `[Y/D/X]` — no per-story prompt
5. Processes stories one by one with progress `[1/N]`, `[2/N]`, etc.
6. For each story: generate → review → save (Jira decision applied silently)
7. Generates consolidated and preprod outputs for applicable modes

## Quick Shortcuts

- `/epic-all <KEY>` — skip the menu, go straight to Mode A (all stories + consolidated + preprod)
- `/epic-testcase <KEY> --demo` — opens the mode menu with demo mode pre-set: show outputs only, no Jira writes for any story
- `@Manual TestCase Generator --help` — show all options

## Validation

Before generating, the agent validates:

- **Key format:** must match `PROJECT-NNNN` (e.g. `HON-37642`). If invalid → `❌ Invalid key format.`
- **Issue type:** must be Epic. If a Story/Bug/Task key is given → `❌ Wrong Jira type: {KEY} is a "{TYPE}". Use /story-testcase for stories.`
- **Issue exists:** if the ticket is not found → `❌ Jira ticket {KEY} was not found.`

## Behavior Ownership

Full workflow logic (all 7 modes, consolidated outputs, preprod suite, Overall Testing ticket) is defined in `.github/agents/manual-testcase-generator.agent.md`.
