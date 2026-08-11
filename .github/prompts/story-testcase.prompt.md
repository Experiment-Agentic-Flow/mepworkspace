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
description: 'Generate Zephyr-compatible QA test cases for a Jira story — full run: generate → review → save files → ask before Jira write-back'
argument-hint: '<STORY_KEY>'
---

# Story Test Cases — Full Run

Generate QA test cases for a Jira story using the Manual TestCase Generator pipeline.

## Command Usage

```
/story-testcase <STORY_KEY>
```

**Examples:**

```
/story-testcase HON-37662
/story-testcase HON-12345
```

## What Happens

1. Fetches the story and its epic from Jira (all fields, auto-discovers Epic Link via `customfield_10106`)
2. Loads up to 10 sibling stories for integration context
3. Generates ≥5 Zephyr-compatible test cases (8-column: Status = Draft, Priority = High/Normal/Low auto-assigned) covering all acceptance criteria, ≥1 negative, ≥1 edge case
4. Runs up to 3 review rounds with Manual TestCase Reviewer — fixes any defects found
5. Saves 2 files to workspace root: `STORY_KEY_test_cases.md`, `_zephyr.csv` (add `--excel` to also generate `.xlsx`)
6. Shows decision menu — waits for your input before any Jira write:
   - **[Y]** Create sub-task + comment (full table + Zephyr CSV) + transition sub-task to Code Review
   - **[D]** Draft only — files already saved, no Jira writes
   - **[P]** Preview again — re-show the generated table
   - **[X]** Cancel — exit without any Jira changes

## Related Commands

- `/epic-testcase <KEY>` — process all stories in an epic
- `@Manual TestCase Generator --help` — show all options

## Validation

Before generating, the agent validates:

- **Key format:** must match `PROJECT-NNNN` (e.g. `HON-37662`). If invalid → `❌ Invalid key format.`
- **Issue type:** must be Story, Bug, Task, or Sub-task. If an Epic key is given the agent automatically switches to Epic mode. Any other type → `❌ Wrong Jira type: {KEY} is a "{TYPE}". Use EPIC MODE for epics.`
- **Issue exists:** if the ticket is not found → `❌ Jira ticket {KEY} was not found.`

## Behavior Ownership

Full workflow logic (phases, templates, reviewer protocol, file formats, Jira write-back) is defined in `.github/agents/manual-testcase-generator.agent.md`.
