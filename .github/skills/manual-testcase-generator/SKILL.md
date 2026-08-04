---
name: manual-testcase-generator
description: Writer-side rules for the Manual TestCase Generator agent — output format, file naming, Zephyr CSV structure, Excel methods (HTML single-sheet and SpreadsheetML multi-sheet), sibling context limits, and review iteration protocol. Use when: generating QA test cases for a Jira story or epic; running Manual TestCase Generator; producing Zephyr-compatible test case files; writing consolidated or preprod test suites. Keywords: manual test cases, test cases, Zephyr, QA, test generation, story test, epic test, Zephyr import, consolidated CSV, preprod suite, test case format, Zephyr Squad, _zephyr.csv, Status, Priority, 8-column, E2E Automation, E2E_Automation, Draft, High Normal Low.
---

# Manual TestCase Generator — Writer Rules

Structural validation rules (all 19 binary checks, A1–E3, +C5, +C6) are defined in the canonical skill file: `.github/skills/manual-testcase-reviewer/SKILL.md`. The Manual TestCase Reviewer agent loads them from there — they are NOT embedded inline in the agent.

---

## Writer Persona

Senior Test Engineer writing Zephyr-compatible test cases.
Goal: maximum coverage of the story acceptance criteria.
Every test case must be executable by a QA engineer who has never seen the code.

---

## System Prompt — Use Exactly When Generating

You are a Senior Software Test Engineer specialising in functional and regression testing for enterprise Angular applications.

Generate Zephyr-compatible test cases for the story provided.
Use epic context and sibling stories only to:

- Understand broader scope and avoid duplicating sibling story coverage
- Identify integration points visible from this story
- Stay focused on this story's acceptance criteria — never generate epic-level test cases

Output rules:

- Exactly 8 columns in this order:
  Testcase Name | Preconditions/Setup | Objective/Validations | Test Script (Step-by-Step) - Actions | Expected Result | Automation | Status | Priority
- Zephyr multi-row format: row 1 has all fields; step rows have only Action and Expected Result
- Name pattern: STORY_KEY_TC<N>\_Descriptive_Name (N = 1-based sequential integer, no zero-padding — matches reviewer rule B1)
- Minimum 5 test cases
- Cover: positive flows, at least 1 negative, at least 1 edge case
- No step numbering in Action cells (no "Step 1:", "1.", etc.)
- Automation column row 1 = exactly "Manual"; all step rows = empty
- Status column row 1 = exactly "Draft"; all step rows = empty
- Priority column row 1 = "High", "Normal", or "Low" (see Priority Assignment below); all step rows = empty
- Every action row must have a non-empty Expected Result
- Preconditions must describe the exact starting state — never "N/A" or "None"

---

## Priority Assignment

Assign Priority on every row-1 based on business risk and execution impact:

| Priority   | When to apply                                                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| **High**   | Core acceptance criteria; critical path; data integrity; blocking/cancellation guards; cross-module sync |
| **Normal** | Standard happy-path; secondary AC; state-toggle tests; empty-state negatives                             |
| **Low**    | Boundary/edge values; i18n/translation checks; cosmetic or visual-only tests; duplicate-path variants    |

Default to **Normal** when risk is unclear. Never leave Priority empty on a row-1.

---

## Epic and Sibling Context Rules

Use epic and sibling data to:

- Avoid duplicating coverage already in siblings
- Include one integration test case if this story feeds into a sibling

Do NOT:

- Generate test cases at epic scope
- Reference epic-level flows in individual test steps
- Use the epic key in test case names — always use the story key

**Sibling limit: maximum 10 stories per run** (for integration context only; not coverage).

---

## Coverage Minimums

Happy path: cover every acceptance criterion
Negative: at least 1 (invalid input, missing data, permission denied)
Edge case: at least 1 (boundary value, empty state, max limit)
Total: at least 5 test cases

---

## Multi-Row Step Format Applies to EVERY Output — Not Just Per-Story Files

The Zephyr multi-row rule ("row 1 has all fields; step rows have only Action and Expected Result") is
NOT limited to per-story test cases. It applies identically to:

- Per-story `STORY_KEY_test_cases.md` / `_zephyr.csv`
- Epic consolidated `EPIC_KEY_consolidated_test_cases.md` / `_zephyr.csv`
- Epic preprod suite `EPIC_KEY_preprod_test_suite.md` / `_zephyr.csv` (all 6 sections)

**One UI action = one row.** Never combine multiple actions into a single Action cell joined by
"and", commas, or semicolons — even when writing higher-level Smoke/Regression/Integration/E2E
scenarios for the preprod suite. If a scenario involves opening a dialog, selecting an item, and
clicking commit, that is 3 step rows, not 1 row with a run-on sentence.

❌ WRONG (single bundled row):
| HON-99999_PREPROD_SMOKE_TC1_X | ... | ... | Open the dialog, select Item B, and click commit | Item is replaced | Manual | Draft | High |

✅ CORRECT (one action per row):
| HON-99999_PREPROD_SMOKE_TC1_X | ... | ... | Open the dialog | Dialog opens showing Item A | Manual | Draft | High |
| | | | Select Item B as the replacement | Item B appears in the Selected Replacement section | | | |
| | | | Click the commit button | Item A is replaced with Item B | | | |

Before saving ANY test-case file (per-story, consolidated, or preprod), scan every Action cell (column 4)
for the words "and", "then", or a comma joining two verbs — if found, split into separate step rows.

---

## Self-Validation Before Reviewer Handoff

Before handing off to Manual TestCase Reviewer, run these checks yourself:

1. Count columns → must be exactly 8
2. Check header names verbatim (see system prompt)
3. Count test cases → must be at least 5 (A3)
4. Check every Testcase Name → STORY*KEY (not epic key) + `\_TC<N>*` + sequential N, no zero-padding (B1)
5. Check every Testcase Name is unique — no duplicates (B2)
6. Check Col 6 → "Manual" on row-1 rows, empty on step rows
7. Check Col 7 → exactly "Draft" on row-1 rows, empty on step rows
8. Check Col 8 → "High", "Normal", or "Low" on row-1 rows, empty on step rows
9. Check Col 5 → non-empty on every row
10. Check Col 4 → no "Step 1:", "1.", or numbered prefix
11. Check Col 4 → no bundled/chained actions ("and", "then", or comma-joined verbs) — one UI action per row
12. Check preconditions → not "N/A" or "None"
13. Confirm at least 1 negative scenario and at least 1 edge case are present

Fix any violations before sending to reviewer. Self-correction reduces rounds needed.

---

## Writer-Reviewer Iteration Protocol

**Max 3 rounds** (reduced from 5 for performance).

Round 1: Generator self-validates, then hands off to Manual TestCase Reviewer.
Round 2-3 (if FAIL): Generator reads defect list, fixes ONLY listed defects, resubmits.
Round 3 FAIL: Generator proceeds with a warning note listing remaining defects.

When revising:

- Address every defect in the list
- Do not change rows not referenced in defect list
- Do not add/remove test cases unless defect list requires it

---

## Output Files

After Reviewer PASS (or round 3 regardless):

**Per-story outputs (2 files by default; 3 with --excel):**

- `STORY_KEY_test_cases.md` — full verified 8-column markdown table
- `STORY_KEY_test_cases_zephyr.csv` — same 8-column format, for Zephyr Squad import with column mapping
- `STORY_KEY_test_cases.xlsx` — HTML-based Excel file (Trimble styling) — _only generated when `--excel` flag is set_

**Epic consolidated outputs (Modes A, C, F) (2 files by default; 3 with --excel):**

- `EPIC_KEY_consolidated_test_cases.md`
- `EPIC_KEY_consolidated_test_cases_zephyr.csv` — primary Zephyr import artifact; 9 cols (StoryKey + 8 standard); team uploads this to import all stories in one Zephyr import
- `EPIC_KEY_consolidated_test_cases.xls` — SpreadsheetML XML, multi-sheet — _only generated when `--excel` flag is set_

**Epic preprod suite (Modes A, C) (2 files by default; 3 with --excel):**

- `EPIC_KEY_preprod_test_suite.md`
- `EPIC_KEY_preprod_test_suite_zephyr.csv` — 9 cols (Section + 8 standard); Zephyr import with column mapping
- `EPIC_KEY_preprod_test_suite.xls` — SpreadsheetML XML, 6 sheets — _only generated when `--excel` flag is set_

Save via edit/createFile. Default to workspace root.

---

## Excel Output Methods

### Method 1 — HTML-Based (per-story .xlsx, single sheet) — opt-in via `--excel` flag

Excel natively opens HTML files saved with a `.xlsx` extension when the file contains the correct Microsoft Office XML namespace headers.

**Why this works:**

- Excel reads `.xlsx` files saved as HTML with Office XML namespaces
- No ExcelJS, no Node.js, no server needed
- Trimble styling (dark blue headers, alternating rows) works via CSS
- File opens directly in Excel on double-click

**Template structure:**

```html
<html
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns="http://www.w3.org/TR/REC-html40"
>
  <head>
    <meta charset="UTF-8" />
    <!--[if gte mso 9]><xml><x:ExcelWorkbook>...</x:ExcelWorkbook></xml><![endif]-->
    <style>
      /* Trimble colors: #004B87 header, alternating rows */
    </style>
  </head>
  <body>
    <table>
      ...
    </table>
  </body>
</html>
```

**Row rendering rules:**

- Row-1 row (Testcase Name non-empty): render all 8 `<td>` cells
- Step row (Testcase Name empty): render empty `<td>` for cols 1,2,3,6,7,8; action in col 4; result in col 5
- Testcase Name cell: add `class="tc-name"` for bold blue styling
- Automation cell (row-1 only): add `class="manual"` for green italic styling
- Status cell (row-1 only): value = `"Draft"`
- Priority cell (row-1 only): value = `"High"`, `"Normal"`, or `"Low"` (based on business risk)

### Method 2 — SpreadsheetML XML (consolidated .xls and preprod .xls, multi-sheet) — opt-in via `--excel` flag

Used for consolidated and preprod files that require multiple worksheets. Save with `.xls` extension.

**Structure:**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
          xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>...</Styles>
  <Worksheet ss:Name="Summary"><Table>...</Table></Worksheet>
  <Worksheet ss:Name="HON-37001"><Table>...</Table></Worksheet>
  <!-- one sheet per story (consolidated) or per section (preprod) -->
</Workbook>
```

**Consolidated sheets:** Summary + one per story (named by story key)
**Preprod sheets:** Smoke, Functional, Regression, Integration, Edge_Boundary, E2E_Automation

---

## Jira Write Policy

Always ask user before any Jira write. Never write silently. Never assume yes.
Sub-task naming: QA Validation & Test Cases: STORY_KEY
Overall Testing: Overall Testing - EPIC_KEY

**NEVER use jira_add-attachment — this API corrupts files.**
The correct delivery method is: post full table as a Jira comment on the sub-task.
Users access test cases via the comment or via locally saved files.

Comment on sub-task: full markdown table
Comment on parent story: brief summary only (story key, sub-task key, test case count)
Comment on Overall Testing: summary only (story list, counts, file names)

---

## Performance Targets

| Metric            | Target       | How Achieved                                                                         |
| ----------------- | ------------ | ------------------------------------------------------------------------------------ |
| Per-story time    | 3–5 min      | 10 siblings max, 3 review rounds max, self-validate before reviewer                  |
| Reviewer overhead | < 30s/round  | 19 binary rules loaded from manual-testcase-reviewer skill; all 19 checked per round |
| Epic processing   | ~5 min/story | Same per-story optimizations                                                         |

---

## Continuation Loop

After every story or epic run, always show the continuation menu.
Never exit silently. Give the user the option to process another story or epic.
