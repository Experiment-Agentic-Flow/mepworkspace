---
agent: 'Playwright PR Gatekeeper'
tools: ['read/readFile', 'search/changes', 'search/codebase', 'execute', 'agent']
description: 'Deep architectural review of Playwright automation PRs — evaluates design quality, framework compliance, test isolation, and code reuse against the full codebase before merge'
argument-hint: '<pr-number-or-branch-name>'
---

# Playwright PR Review

Perform a comprehensive architectural review of a Playwright automation Pull Request, evaluating design quality, framework compliance, test isolation, and code reuse against the full existing codebase. This prompt invokes the **Playwright PR Gatekeeper** agent.

## Command Usage

```bash
# Review by source branch name
/playwright-pr-review feature/QA-1234-checkout-flow

# Review by Bitbucket PR number (requires eTools MCP)
/playwright-pr-review 4821
```

---

## What This Reviews

The Gatekeeper performs a two-phase analysis: static hygiene checks (same rules as the local auditor) **plus** a full architectural compliance audit cross-referenced against the entire existing codebase.

| Dimension             | What Is Evaluated                                                                                                 |
| --------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 🏗️ Page Object Model  | Are raw locators inside `test()` bodies? Is a Page Object missing for a tested screen?                            |
| 🔁 Code Reuse / DRY   | Does duplicated logic (≥ 5 consecutive identical statements) already exist in a Page Object, fixture, or helper?  |
| 🧪 Test Isolation     | Are browser contexts, cookies, `localStorage`, and API-created data properly cleaned up?                          |
| 🎯 Selector Quality   | Do all selectors use `getByRole()`, `getByLabel()`, `getByText()`, or `getByTestId()`?                            |
| ⏳ Async Hygiene      | Are all Playwright actions and `expect()` calls properly `await`ed?                                               |
| 🔒 Secret Exposure    | Are credentials or tokens hardcoded anywhere in the diff? Are new env vars documented in `.env.example`?          |
| ✅ Assertion Quality  | Are assertions meaningful? Do they validate business outcomes? Is there ≥ 1 per test?                             |
| ⚙️ CI/CD Stability    | Are there `waitForTimeout()` calls, `networkidle` waits, or test ordering dependencies?                           |
| 🎲 Flakiness Patterns | Are there time-dependent assertions, non-deterministic counts, or unguaranteed `nth(0)` assertions?               |
| 🔧 Config Compliance  | Does `playwright.config.ts` have retries, screenshot/video/trace settings, and correct `fullyParallel` alignment? |

---

## Review Pipeline

```
┌────────────────────┐   ┌────────────────────┐   ┌────────────────────┐
│  Step 1            │   │  Step 2            │   │  Step 3            │
│  Resolve Input     │──▶│  Discover          │──▶│  Static Analysis   │
│  Fetch Diff        │   │  Existing          │   │  (6 rule checks)   │
│                    │   │  Codebase          │   │                    │
└────────────────────┘   └────────────────────┘   └────────────────────┘
         │                        │                        │
    Branch/PR diff          Page Objects           Blocking issues
    Changed files           Fixtures               Async violations
    PR metadata             Helpers/utils          Secret exposure
                            Config files           Selector fragility
                                 │
                                 ▼
                    ┌────────────────────┐   ┌────────────────────┐
                    │  Step 4            │──▶│  Step 5            │
                    │  Architectural     │   │  Score & Report    │
                    │  Compliance Audit  │   │                    │
                    └────────────────────┘   └────────────────────┘
                             │                        │
                    POM compliance           Compliance scores (1–10)
                    Fixture usage            Prioritized findings
                    Assertion quality        Duplication table
                    CI stability             Verdict: APPROVED /
                                            CHANGES REQUIRED
```

---

## Verdict Definitions

| Verdict                          | Condition                                       | Reviewer Action                           |
| -------------------------------- | ----------------------------------------------- | ----------------------------------------- |
| ✅ **APPROVED**                  | Zero 🔴 Blocking and zero 🟠 High findings      | Reviewer may approve and merge            |
| 🔄 **APPROVED WITH SUGGESTIONS** | Zero 🔴 Blocking; only 🟡 Medium or 💡 findings | Reviewer may approve; suggestions tracked |
| 🚫 **CHANGES REQUIRED**          | One or more 🔴 Blocking or 🟠 High findings     | Author must fix and request re-review     |

---

## Automatic Merge Blockers

Any of the following in any file in the PR **automatically produces a 🚫 CHANGES REQUIRED verdict**:

| Condition                                        | Reason                                                |
| ------------------------------------------------ | ----------------------------------------------------- |
| `test.only()`, `it.only()`, or `describe.only()` | Silently skips the entire test suite in CI            |
| Hardcoded credential, token, or password string  | Security violation — must not reach version control   |
| Missing `await` on a Playwright action           | Silent false-positive — test passes without executing |
| A `test()` block with zero `expect()` calls      | Test provides no validation signal whatsoever         |
| `debugger` statement                             | Pauses V8 execution — CI runner hangs indefinitely    |
| `page.pause()`                                   | Opens interactive mode — CI runner hangs indefinitely |

---

## Architectural Review Checklist

Use this alongside the automated report as a peer reviewer:

### Page Object Model

- [ ] New `page.locator()` / `page.getBy*()` calls inside `test()` bodies are encapsulated in a Page Object method
- [ ] Each Page Object is single-responsibility — one screen, dialog, or widget per file
- [ ] Page Object files are placed in `pages/` or `page-objects/` directory
- [ ] Page Object methods are single-action (one user gesture or assertion group per method)
- [ ] Page Objects are imported and instantiated, not re-created inline in each test

### Fixture & Lifecycle Usage

- [ ] Authentication setup uses a shared fixture — not a `beforeAll` block duplicated across files
- [ ] Browser context creation uses `test.extend()` — not manual `browser.newContext()` in test bodies
- [ ] Custom fixtures are defined in the shared `fixtures/` directory
- [ ] `beforeEach` and `afterEach` are symmetric — every allocation has a paired teardown

### Test Structure & Independence

- [ ] Each test is runnable in isolation (no ordering dependency on a previous test)
- [ ] `test.describe()` groups reflect functional areas, not file or class names
- [ ] Test names follow `should [action] when [condition]` convention
- [ ] No `let` variables shared and mutated across tests in the same describe block

### Code Reuse

- [ ] Login/auth flows use `fixtures/auth.fixture.ts` or equivalent shared fixture
- [ ] Navigation reuses existing Page Object `goto()` methods — not raw `page.goto('/same/path')`
- [ ] Repeated API setup payloads are extracted into `test-data/` or factory helpers
- [ ] String constants used in ≥ 3 tests are defined in a shared constants file

### Assertion Quality

- [ ] Every `test()` block contains at least one `expect()` assertion
- [ ] Assertions validate user-visible outcomes: `toBeVisible()`, `toHaveText()`, `toHaveURL()`, `toHaveTitle()`
- [ ] No assertions on implementation internals: CSS class names, DOM hierarchy, internal data attributes
- [ ] Soft assertions (`expect.soft()`) are used only with an explanatory comment

### CI/CD Stability

- [ ] No `page.waitForTimeout()` — use `waitForSelector()`, `waitForLoadState()`, or locator auto-waiting
- [ ] No `networkidle` wait state — use `waitForLoadState('load')` or wait for a specific element (`domcontentloaded` fires before SPA bootstrapping and is not a safe substitute)
- [ ] No test data dependencies between tests (each test creates and cleans up its own data)
- [ ] Tests are safe for `fullyParallel: true` — no process-level global mutations or shared file I/O

---

## Duplication Detection Reference

The Gatekeeper cross-references every new interaction pattern against the existing framework inventory. Common patterns and their existing solutions:

| New Pattern Found                                     | Check For Existing Solution                                                |
| ----------------------------------------------------- | -------------------------------------------------------------------------- |
| `goto('/login')` + fill email + fill password + click | `fixtures/auth.fixture.ts` — `authenticatedPage` or `loggedInPage` fixture |
| Repeated `page.goto('/some-route')` in `beforeEach`   | Existing Page Object `goto()` method or navigation helper                  |
| `request.post('/api/...')` with repeated payload      | API helper in `api/` or test data factory                                  |
| Same URL constant in ≥ 3 tests                        | Route constant in `constants/routes.ts` or equivalent                      |
| Same assertion block in ≥ 3 tests                     | Page Object assertion helper method                                        |

When a duplication is found, the report cites the **exact existing file and line** — never a generic suggestion.

---

## Selector Standards (enforced by the Gatekeeper)

| ❌ Prohibited                         | ✅ Required Alternative                            |
| ------------------------------------- | -------------------------------------------------- |
| `xpath=/html/body/div[1]/form/button` | `getByRole('button', { name: 'Submit' })`          |
| `div.wrapper > div.row > span.text`   | `getByText('Expected Label', { exact: true })`     |
| `li:nth-child(3)`                     | `getByRole('listitem', { name: 'Third Item' })`    |
| `page.locator('button').nth(2)`       | `getByRole('button', { name: 'Specific Action' })` |
| `.primary-btn`, `#auto_id_1234`       | `getByTestId('descriptive-test-id')`               |

---

## Compliance Score Interpretation

The Gatekeeper produces a score (1–10) per dimension and an overall score:

| Overall Score | Risk Level  | Recommended Action                         |
| ------------- | ----------- | ------------------------------------------ |
| 9–10          | 🟢 Low      | Approve and merge                          |
| 7–8           | 🟡 Minor    | Approve with suggestions tracked           |
| 5–6           | 🟠 Moderate | Fix High-priority items before merge       |
| < 5           | 🔴 High     | Significant rework required — do not merge |

---

## Relationship to Local Audit

This PR review is a **superset** of the local audit:

| Capability                           | `/playwright-review` | `/playwright-pr-review` |
| ------------------------------------ | -------------------- | ----------------------- |
| Debug artifact detection             | ✅                   | ✅                      |
| Async hygiene                        | ✅                   | ✅                      |
| Secret exposure                      | ✅                   | ✅                      |
| Selector robustness                  | ✅                   | ✅                      |
| Test isolation                       | ✅                   | ✅                      |
| Code duplication (within diff)       | ✅                   | ✅                      |
| Code duplication (vs. full codebase) | ❌                   | ✅                      |
| Page Object Model compliance         | ❌                   | ✅                      |
| Fixture usage audit                  | ❌                   | ✅                      |
| Assertion quality audit              | ❌                   | ✅                      |
| CI/CD stability audit                | ❌                   | ✅                      |
| Compliance score per dimension       | ❌                   | ✅                      |
| Merge verdict                        | ❌                   | ✅                      |

**Best practice**: Authors should run `/playwright-review` before opening a PR so that the Gatekeeper can focus on architectural concerns, not basic hygiene.

---

## References

- `.github/skills/playwright-static-analyzer/SKILL.md` — all detection rule definitions and severity thresholds
- `.github/agents/playwright-pr-gatekeeper.agent.md` — gatekeeper agent workflow and strict contracts
- `.github/prompts/playwright-review.prompt.md` — pre-commit local audit (author self-review)
- `.github/copilot-instructions.md` — global workspace standards
- `.github/instructions/testing.instructions.md` — workspace testing conventions
