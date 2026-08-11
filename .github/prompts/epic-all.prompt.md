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
description: 'Generate QA test cases for ALL stories in a Jira epic — full run: per-story MD + CSV + consolidated outputs + preprod suite + optional Overall Testing ticket (add --excel for Excel outputs)'
argument-hint: '<EPIC_KEY>'
---

# Epic Test Cases — Full Run (Mode A)

The most complete epic option. Generates test cases for every story, saves all consolidated outputs, and produces a preprod test suite — all in one run.

## Command Usage

```
/epic-all <EPIC_KEY>
```

**Examples:**

```
/epic-all HON-37642
/epic-all HON-99999
```

## What Happens

1. Fetches the epic and all its stories from Jira
2. Announces: epic name, story count, status breakdown
3. **Skips the mode menu** — runs Mode A directly
4. Asks **once** how to handle Jira writes for all stories `[Y/D/X]` — applied silently to every story (no per-story prompt)
5. For each story: generate → review (max 3 rounds) → save per-story files
6. After all stories, generates **consolidated outputs**:
   - `EPIC_KEY_consolidated_test_cases.md` — all stories in one markdown file
   - `EPIC_KEY_consolidated_test_cases_zephyr.csv` — **primary Zephyr import artifact** (StoryKey column included)
   - `EPIC_KEY_consolidated_test_cases.xls` — multi-sheet: Summary + one sheet per story _(only with `--excel` flag)_
7. Generates **preprod test suite** (6 sections: Smoke, Functional, Regression, Integration, Edge/Boundary, E2E Automation Workflow):
   - `EPIC_KEY_preprod_test_suite.md`
   - `EPIC_KEY_preprod_test_suite_zephyr.csv` — Section column included for Zephyr mapping
   - `EPIC_KEY_preprod_test_suite.xls` — 6 sheets _(only with `--excel` flag)_
8. Asks whether to create the **Overall Testing ticket** on the epic
9. Shows continuation menu

## Per-Story Files (2 per story by default; 3 with --excel)

| File                              | Description                                               |
| --------------------------------- | --------------------------------------------------------- |
| `STORY_KEY_test_cases.md`         | Full 8-column markdown table (Status + Priority included) |
| `STORY_KEY_test_cases_zephyr.csv` | Zephyr Squad import format                                |
| `STORY_KEY_test_cases.xlsx`       | Excel with Trimble styling — _only with `--excel` flag_   |

## When to Use

- Sprint end — need the complete QA deliverable for the whole epic in one shot
- Before a release — use the consolidated Zephyr CSV to import everything at once
- Preprod sign-off — use the preprod suite for Smoke/Regression/Integration testing

## Related Commands

- `/epic-testcase <KEY>` — opens mode menu (choose A/B/C/D/F/H/X for finer control)
- `/epic-testcase <KEY> --demo` — dry run via the mode menu: show outputs only, no Jira writes
- `/story-testcase <KEY>` — single story only
- `@Manual TestCase Generator --help` — show all options

## Validation

Before generating, the agent validates:

- **Key format:** must match `PROJECT-NNNN` (e.g. `HON-37642`). If invalid → `❌ Invalid key format.`
- **Issue type:** must be Epic. If a Story/Bug/Task key is given → `❌ Wrong Jira type: {KEY} is a "{TYPE}". Use /story-testcase for stories.`
- **Issue exists:** if the ticket is not found → `❌ Jira ticket {KEY} was not found.`

## Behavior Ownership

Full workflow logic is defined in `.github/agents/manual-testcase-generator.agent.md`. This prompt triggers Epic Mode A directly — it is not a separate implementation.
