---
name: manual-testcase-reviewer
description: Explicit pass/fail audit rules for the Manual TestCase Reviewer agent. Every rule is a binary check — either it passes or it produces a numbered defect. Use when: reviewing or validating generated test case tables; auditing Zephyr-format test cases; checking Manual TestCase Generator output for structural, naming, content, or coverage defects before Jira write-back. Keywords: manual test cases, test review, test audit, QA validation, test case review, 19 rules, Zephyr validation, test case audit, defect list, PASS FAIL, A1 B1 C1 D1 E1 C5 C6.
---

# Manual TestCase Reviewer — Audit Rules

This skill defines every rule the Reviewer agent MUST check. There is no judgment involved. Each rule either passes or fails. A table that fails any single rule MUST NOT be passed to Jira.

---

## Rule Set A — Table Structure (Structural Integrity)

### A1 — Column Count

The table MUST have exactly 8 columns.
FAIL if: fewer than 8 columns, more than 8 columns, or any column is merged/split.

### A2 — Column Header Names (exact, in exact order)

Column 1: `Testcase Name`
Column 2: `Preconditions/Setup`
Column 3: `Objective/Validations`
Column 4: `Test Script (Step-by-Step) - Actions`
Column 5: `Expected Result`
Column 6: `Automation`
Column 7: `Status`
Column 8: `Priority`

FAIL if: any header is renamed, abbreviated, reordered, or missing.

### A3 — Minimum Test Case Count

The table MUST contain at least 5 distinct test cases.
FAIL if: fewer than 5 rows have a non-empty Testcase Name.

---

## Rule Set B — Naming Convention

### B1 — Test Case Name Pattern

Every non-empty Testcase Name cell MUST match exactly:

```
<JIRA_KEY>_TC<N>_<Descriptive_Name>
```

Where:

- `<JIRA_KEY>` is the story key (e.g. HON-37662) — never the epic key
- `<N>` is a 1-based sequential integer (1, 2, 3...) — no zero-padding, no gaps
- `<Descriptive_Name>` uses underscores between words, title-case, describes what is verified

FAIL if: any test case name does not match this pattern.
FAIL if: numbering is not sequential starting from 1 (e.g. TC1 exists, TC3 exists, TC2 is missing).
FAIL if: the epic key is used instead of the story key.
FAIL if: any test case uses zero-padded step numbers (e.g., TC01, TC02).

### B2 — Unique Names

Every test case name MUST be unique within the table.
FAIL if: any two test case names are identical.

---

## Rule Set C — Row Structure (Zephyr Multi-Row Format)

### C1 — Row 1 of each test case (header row)

The first row of each test case (the row with a non-empty Testcase Name) MUST have:

- Column 1 (Testcase Name): non-empty, matches B1 pattern
- Column 2 (Preconditions/Setup): non-empty
- Column 3 (Objective/Validations): non-empty
- Column 4 (Test Script - Actions): non-empty (the first action step)
- Column 5 (Expected Result): non-empty
- Column 6 (Automation): exactly the word `Manual` — nothing else
- Column 7 (Status): exactly the word `Draft` — nothing else
- Column 8 (Priority): exactly `High`, `Normal`, or `Low` — nothing else

FAIL if: any of the above cells violates its rule.

### C2 — Step rows (rows 2 to N of each test case)

Any row where Testcase Name is empty is a step row. Step rows MUST have:

- Column 1 (Testcase Name): empty
- Column 2 (Preconditions/Setup): empty
- Column 3 (Objective/Validations): empty
- Column 4 (Test Script - Actions): non-empty
- Column 5 (Expected Result): non-empty
- Column 6 (Automation): empty
- Column 7 (Status): empty
- Column 8 (Priority): empty

FAIL if: any step row has content in columns 1, 2, 3, 6, 7, or 8.
FAIL if: any step row has an empty column 4 or column 5.

### C3 — Manual keyword placement

> Note: C3–C6 intentionally re-state parts of C1/C2 as standalone, independently-checkable rules (each targets one specific cell in isolation). This duplication is by design, not an oversight — do not remove C3–C6 in favor of C1/C2 alone.

The word `Manual` MUST appear in column 6 of row 1 of each test case only.
FAIL if: `Manual` appears in column 6 of any step row.
FAIL if: `Manual` appears in any column other than column 6.
FAIL if: column 6 of row 1 contains anything other than exactly `Manual`.

### C4 — Expected Result never empty

Every single row (row 1 and all step rows) MUST have a non-empty Expected Result.
FAIL if: any row has an empty column 5.

### C5 — Status value

Column 7 (Status) of each row-1 MUST contain exactly `Draft`.
FAIL if: column 7 of any row-1 is empty or contains a value other than `Draft`.
FAIL if: column 7 contains any value on a step row.

### C6 — Priority value

Column 8 (Priority) of each row-1 MUST contain exactly `High`, `Normal`, or `Low`.
FAIL if: column 8 of any row-1 is empty or contains a value other than `High`, `Normal`, or `Low`.
FAIL if: column 8 contains any value on a step row.

---

## Rule Set D — Content Quality

### D1 — No step numbering prefixes

Action cells (column 4) MUST NOT contain step number prefixes.
FAIL if: any action cell starts with `Step 1:`, `Step 2:`, `1.`, `2.`, or any numbered prefix.

### D2 — No epic-level content in test steps

Test steps and expected results MUST be specific to the story being tested.
FAIL if: any action or expected result references epic-scope behaviour not related to the story.

> This rule requires the story description as input. If the story cannot be fetched, mark the rule as SKIP and note it in the defect list.

### D3 — No placeholder steps

FAIL if: any action cell contains `Setup: Review preconditions`, `Review prerequisites`, `Review the preconditions`, or any variation of "review/check the setup" as a test step.
FAIL if: any action cell is a generic navigation or login step with no story-specific context (e.g. `Navigate to the application`, `Open a browser`, `Log in to the system` used as a standalone step with no further detail).

### D4 — Preconditions not empty or generic

Column 2 of each test case row 1 MUST describe a specific starting state.
FAIL if: any precondition cell contains only `N/A`, `None`, or is empty.

### D5 — Objective is specific

Column 3 of each test case row 1 MUST be a single sentence describing what the test verifies.
FAIL if: the objective matches the `<Descriptive_Name>` segment of the test case name with underscores replaced by spaces (case-insensitive).
FAIL if: the objective is generic (e.g. `Verify the feature`).

---

## Rule Set E — Coverage

### E1 — Acceptance criteria coverage

Every acceptance criterion stated in the story description MUST be covered by at least one test case.
FAIL if: any acceptance criterion has no corresponding test case.

> This rule requires the story description as input. If the story cannot be fetched, mark the rule as SKIP and note it in the defect list.

### E2 — Negative scenario present

At least one test case MUST test an invalid input, missing data, unauthorized access, or error condition.
FAIL if: all test cases are positive/happy-path only.

### E3 — Edge case present

At least one test case MUST test a boundary value, empty state, maximum limit, or concurrent operation.
FAIL if: no edge case test case is present.

---

## Reviewer Output Format

### If ALL rules pass

```
REVIEW RESULT: PASS
Checks passed: A1 A2 A3 B1 B2 C1 C2 C3 C4 C5 C6 D1 D2 D3 D4 D5 E1 E2 E3
Test cases: <N>
Ready for artifact generation.
```

### If ANY rule fails

```
REVIEW RESULT: FAIL
Round: <N of 3>

Defects found:
1. [B1] Test case names use epic key HON-99999 instead of story key HON-37662 — fix all names
2. [C3] "Manual" appears in step row 3 of HON-37662_TC2 — remove from step rows
3. [C4] Row 6 (step 2 of HON-37662_TC3) has empty Expected Result — add expected result
4. [E2] No negative scenario present — add at least one test case for invalid/error conditions

Do not restate the table. Return only this defect list.
The Generator agent will revise and resubmit.
```

---

## Reviewer Conduct Rules

- Report ALL defects found in a single response — do not stop at the first failure
- Do NOT rewrite or suggest corrections — list defects only, Generator revises
- Do NOT pass a table that has even one failing rule
- Do NOT add new test cases yourself — that is the Generator's responsibility
- If Round 3 is reached and the table still fails, return FAIL with the remaining defects and the note: `MAX ITERATIONS REACHED — review manually before publishing`
