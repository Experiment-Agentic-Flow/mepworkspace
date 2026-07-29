---
name: playwright-static-analyzer
description: Static analysis capability contract for Playwright automation code review. Defines the detection rules, severity thresholds, and remediation guidance for DetectDebugArtifacts(), AuditAsyncHygiene(), InspectCodeDuplication(), CheckTestIsolation(), VerifySelectorRobustness(), ScanForExposedSecrets(), DetectFlakinessPatterns(), and CheckConfigCompliance(). Consumed by playwright-local-auditor and playwright-pr-gatekeeper agents.
---

# Playwright Static Analyzer

Reusable analysis capability contract. This skill is the **single source of truth** for all detection rules, severity classifications, and remediation guidance used by the Playwright review agents.

**Consumed by:**

- `.github/agents/playwright-local-auditor.agent.md` — runs all eight functions on the local diff scope
- `.github/agents/playwright-pr-gatekeeper.agent.md` — runs all eight functions with full cross-codebase scope

If detection rules need to change, update this skill first — then validate that both consuming agents remain consistent.

---

## Severity Reference

| Symbol | Severity       | Gate Impact                                           |
| ------ | -------------- | ----------------------------------------------------- |
| 🔴     | **Blocking**   | PR creation blocked (local) / Merge blocked (PR)      |
| 🟠     | **High**       | Strong recommendation to fix before merge             |
| 🟡     | **Medium**     | Should be addressed; can merge with a tracking ticket |
| 💡     | **Suggestion** | Optional improvement; author's discretion             |

---

## `DetectDebugArtifacts()`

**Purpose**: Identify developer debugging remnants that must be removed before code is shared or merged.
These items silently alter test execution behaviour in CI and must never reach a PR.

### Detection Patterns

| Pattern                                                             | Signal                                                                                      | Severity          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------- | --------- |
| `test.only(...)`                                                    | `\btest\.only\s*\(`                                                                         | 🔴 Blocking       |
| `describe.only(...)`                                                | `\bdescribe\.only\s*\(`                                                                     | 🔴 Blocking       |
| `it.only(...)`                                                      | `\bit\.only\s*\(`                                                                           | 🔴 Blocking       |
| `debugger` statement                                                | `\bdebugger\b`                                                                              | 🔴 Blocking       |
| `page.pause()`                                                      | `\bpage\.pause\s*\(`                                                                        | 🔴 Blocking       |
| `test.skip(...)` without ticket comment                             | `test\.skip\(` not preceded by `// TODO(` on same or previous line                          | 🟠 High           |
| `test.slow()` without explanatory comment                           | `\btest\.slow\s*\(` not preceded by a `//` comment on same or previous line                 | 🟡 Medium         |
| `console.log(...)` in test or page file                             | `\bconsole\.log\s*\(`                                                                       | 🟠 High           |
| `console.error(...)` in test body                                   | `\bconsole\.error\s*\(`                                                                     | 🟠 High           |
| `console.warn(...)` in test body                                    | `\bconsole\.warn\s*\(`                                                                      | 🟡 Medium         |
| Stale `TODO` / `FIXME` without a ticket ID                          | `//\s\*(TODO                                                                                | FIXME)(?!\s\*\()` | 🟡 Medium |
| New test in a file where other tests are tagged but this one is not | Test body without a Playwright tag (`{ tag: '@smoke' }` etc.) when sibling tests carry tags | 🟡 Medium         |

### Why These Are Blocking

- **`.only()`**: Silently skips every other test in the file/suite in CI. One `.only()` can mask hundreds of regressions.
- **`page.pause()`**: Opens an interactive browser debugger that blocks CI execution indefinitely.
- **`debugger`**: Pauses V8 execution — only resumes under an attached debugger, which CI runners do not have.

### Remediation

```typescript
// ❌ Blocks entire suite in CI
test.only('my test', async ({ page }) => { ... });

// ✅ Run the full suite
test('my test', async ({ page }) => { ... });

// ❌ Blocks CI indefinitely
await page.pause();

// ✅ Remove before commit; use Playwright trace viewer for debugging
// (no code replacement needed)

// ❌ Skipped test with no context
test.skip('edge case', async ({ page }) => { ... });

// ✅ Skipped test with required tracking reference — TODO must precede test.skip()
// TODO(QA-4521): Unskip once backend fixes error response — expected fix in Sprint 12
test.skip('should handle edge case', async ({ page }) => {
});

// ❌ Debug output polluting CI logs
console.log('response:', JSON.stringify(response));

// ✅ Structured test annotation (visible in Playwright report)
test.info().annotations.push({ type: 'debug', description: JSON.stringify(response) });
```

---

## `AuditAsyncHygiene()`

**Purpose**: Detect missing `await` on asynchronous Playwright operations.
An un-awaited Playwright call returns a Promise immediately — the action is never actually executed,
but the test continues and may pass, creating a false-positive result.

### Detection Patterns

Scan for any Playwright API call that is **not** preceded by `await`:

| Pattern                                   | Example Violation                              | Severity    |
| ----------------------------------------- | ---------------------------------------------- | ----------- |
| `page.goto()` without `await`             | `page.goto('/login')`                          | 🔴 Blocking |
| `page.click()` without `await`            | `page.click('#submit')`                        | 🔴 Blocking |
| `page.fill()` without `await`             | `page.fill('#email', 'user@test.com')`         | 🔴 Blocking |
| `page.type()` without `await`             | `page.type('#search', 'query')`                | 🔴 Blocking |
| `page.press()` without `await`            | `page.press('#input', 'Enter')`                | 🔴 Blocking |
| `page.selectOption()` without `await`     | `page.selectOption('#lang', 'en')`             | 🔴 Blocking |
| `page.waitForSelector()` without `await`  | `page.waitForSelector('.modal')`               | 🔴 Blocking |
| `page.waitForLoadState()` without `await` | `page.waitForLoadState('networkidle')`         | 🔴 Blocking |
| `expect(...)` without `await`             | `expect(page.getByText('OK')).toBeVisible()`   | 🔴 Blocking |
| `locator.click()` without `await`         | `loginPage.submitButton.click()`               | 🔴 Blocking |
| `locator.fill()` without `await`          | `searchInput.fill('query')`                    | 🔴 Blocking |
| `locator.check()` without `await`         | `checkbox.check()`                             | 🔴 Blocking |
| `locator.uncheck()` without `await`       | `checkbox.uncheck()`                           | 🔴 Blocking |
| `locator.hover()` without `await`         | `menuItem.hover()`                             | 🔴 Blocking |
| `locator.dblclick()` without `await`      | `row.dblclick()`                               | 🔴 Blocking |
| `locator.focus()` without `await`         | `inputField.focus()`                           | 🔴 Blocking |
| Unresolved Promise in a helper returning  | async helper function not awaited at call site | 🟠 High     |

### Remediation

```typescript
// ❌ Unawaited — action never executes; test passes silently
page.click('#submit');
expect(page.getByRole('heading')).toBeVisible();

// ✅ Awaited — action executes; test reflects true application state
await page.click('#submit');
await expect(page.getByRole('heading')).toBeVisible();
```

### Detection Heuristic

A call is suspicious when **any** of these conditions are true:

1. **Standalone statement** — it appears on its own statement line AND the line does not start with `await`, `return await`, or `void`
2. **Assignment without await** — it appears on the right side of an assignment (`const x = page.click(...)`, `let result = page.fill(...)`) without `await` before the Playwright call
3. **Chained without await** — a method chain starting with a Playwright locator (`.click()`, `.fill()`, `.check()`, `.hover()`, `.dblclick()`, `.focus()`) that is not itself prefixed with `await`

> **Note:** `.then()` chaining is **not** an acceptable substitute for `await` on Playwright operations. Chaining `.then(cb)` on a Playwright action bypasses async/await and can introduce race conditions and ordering bugs. Flag any Playwright call followed by `.then()` as a missing-`await` violation.

```typescript
// ❌ Assignment without await — Promise stored, never resolved
const handle = page.click('#submit'); // handle is a Promise, not a result
const text = page.textContent('.title'); // text is a Promise<string|null>

// ✅ Correct — await before the Playwright call
const text = await page.textContent('.title');
await page.click('#submit');
```

---

## `InspectCodeDuplication()`

**Purpose**: Identify repeated logic that already exists — or should be extracted — as shared Page Objects, fixtures, or helpers. Prevents the codebase from accumulating parallel implementations of the same workflow.

### Scope by Agent

| Agent                      | Scope                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `playwright-local-auditor` | Within the diff only — repeated blocks within new/changed files                                        |
| `playwright-pr-gatekeeper` | Full codebase — cross-references diff against all existing `.page.ts`, `.fixture.ts`, `helpers/` files |

### Detection Patterns (Within Diff)

| Pattern                                                             | Signal                                                                    | Severity  |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------- |
| Login sequence repeated in ≥ 2 tests                                | `goto` + `fill` (email) + `fill` (password) + `click` appearing ≥ 2 times | 🟠 High   |
| `page.goto(url)` with the same path in multiple `beforeEach` blocks | Same literal URL in ≥ 2 `beforeEach` calls                                | 🟡 Medium |
| Identical assertion block in ≥ 3 tests                              | Same `expect(...)` chain copy-pasted across tests                         | 🟡 Medium |
| Same API request payload in ≥ 2 tests                               | Identical JSON body object in multiple `request.post()` calls             | 🟡 Medium |
| Same string constant used in ≥ 3 locations                          | Magic string used 3+ times across the changed files                       | 🟡 Medium |

### Cross-Codebase Detection (PR Gatekeeper Only)

**Similarity threshold:** Only flag duplication when ≥ 5 consecutive statements are identical or functionally equivalent in sequence. Do not flag shared helper calls or single-line assertions as duplication — they are expected reuse of shared abstractions.

After discovering the existing framework inventory in Step 2, match new code against:

```
For each new interaction pattern in the diff:
  Search existing *.page.ts files for a method that performs the same action.
  Search existing *.fixture.ts files for a fixture that provides the same context.
  Search helpers/ and utils/ for a function that implements the same utility.

If a match is found, report:
  Duplication: [description of pattern]
  New location:   [file:line-range in PR]
  Existing match: [file:line] — [ClassName.methodName() or fixtureName]
  Suggested fix:  Replace with [existing reference]
```

### Remediation

```typescript
// ❌ Login duplicated in every test file's beforeEach
beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.fill('#email', process.env.TEST_EMAIL!);
  await page.fill('#password', process.env.TEST_PASSWORD!);
  await page.click('[data-testid="login-btn"]');
});

// ✅ Use the shared auth fixture
import { test } from '../fixtures/auth.fixture';

test('should display dashboard', async ({ authenticatedPage }) => {
  await expect(authenticatedPage.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
```

---

## `CheckTestIsolation()`

**Purpose**: Verify that tests do not share or leak state between executions, ensuring they run correctly in any order and in parallel CI environments.

### Blocking Violations

| Pattern                                                               | Signal                                                                                | Severity    |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------- |
| `beforeAll` mutates shared data without a matching `afterAll` cleanup | DB write / API create in `beforeAll`, no corresponding delete/reset in `afterAll`     | 🔴 Blocking |
| Shared `page` object declared with `let` outside all `test()` scopes  | `let page: Page` at describe-block level, assigned in `beforeEach`, used across tests | 🔴 Blocking |
| A test reads a variable written by a previous test                    | `let result` assigned in `test A`, read in `test B`                                   | 🔴 Blocking |

### High Priority Violations

| Pattern                                                              | Signal                                                                                       | Severity  |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------- |
| `beforeAll` used for per-test resource setup                         | Single `beforeAll` that allocates a resource that should be recreated per test               | 🟠 High   |
| `beforeEach` allocates a resource without a matching `afterEach`     | `browser.newContext()` or `page.goto()` in `beforeEach` with no `afterEach` cleanup          | 🟠 High   |
| `localStorage`/`sessionStorage` set in a test without explicit clear | `page.evaluate(() => localStorage.setItem(...))` without a matching `clear()` in `afterEach` | 🟠 High   |
| `process.env` mutation inside a test body                            | `process.env.FEATURE_FLAG = 'true'` inside `test()`                                          | 🟠 High   |
| `test.setTimeout()` masking an inherently slow operation             | Long timeout without an explanatory comment                                                  | 🟡 Medium |

### Medium Priority Violations

| Pattern                                                                     | Signal                                                                | Severity  |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------- |
| `browser.newContext()` called manually without `context.close()` in cleanup | Manual context creation without teardown                              | 🟡 Medium |
| Cookie state modified without cleanup                                       | `page.context().addCookies()` without `clearCookies()` in `afterEach` | 🟡 Medium |

### Remediation

```typescript
// ❌ Shared mutable state — tests are order-dependent
let userId: string;

test.describe('User management', () => {
  beforeAll(async ({ request }) => {
    const res = await request.post('/api/users', { data: { name: 'Test' } });
    userId = (await res.json()).id; // Leaked into module scope
  });

  test('reads user', async ({ request }) => {
    await request.get(`/api/users/${userId}`); // Depends on test order
  });
});

// ✅ Isolated — each test manages its own resources
test.describe('User management', () => {
  test('reads created user', async ({ request }) => {
    const createRes = await request.post('/api/users', { data: { name: 'Test' } });
    const { id } = await createRes.json();

    const getRes = await request.get(`/api/users/${id}`);
    await expect(getRes).toBeOK();

    await request.delete(`/api/users/${id}`); // Clean up within the test
  });
});
```

---

## `VerifySelectorRobustness()`

**Purpose**: Identify element selectors that are tightly coupled to DOM structure, styling, or implementation details — and will silently break on every UI refactor.

### Prohibited Selectors

| Pattern                                         | Example                                    | Severity    |
| ----------------------------------------------- | ------------------------------------------ | ----------- |
| Absolute XPath                                  | `xpath=/html/body/div[1]/div[2]/button`    | 🔴 Blocking |
| Deep CSS chain (3+ levels)                      | `div.container > div.row > span.label`     | 🔴 Blocking |
| `nth-child` / `nth-of-type` without context     | `li:nth-child(3)`, `tr:nth-of-type(2)`     | 🟠 High     |
| Positional `.nth()` without a meaningful filter | `page.locator('button').nth(2)`            | 🟠 High     |
| Generic single-class selector                   | `.btn`, `.item`, `.row`, `.col`            | 🟠 High     |
| Auto-generated ID                               | `#div_1234`, `#component__heading--xyz123` | 🟡 Medium   |
| Attribute selector on styling class             | `[class*="active"]`, `[class~="selected"]` | 🟡 Medium   |

### Mandated Selector Hierarchy

Use selectors in this priority order:

| Priority    | Playwright API                              | Use Case                                                                           |
| ----------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| 1st         | `getByRole('button', { name: 'Submit' })`   | All interactive elements with an ARIA role                                         |
| 2nd         | `getByLabel('Email address')`               | Form inputs with an associated `<label>`                                           |
| 3rd         | `getByText('Add to Cart', { exact: true })` | Visible text on links, headings, static labels                                     |
| 4th         | `getByPlaceholder('Search products...')`    | Input fields with placeholder text                                                 |
| 5th         | `getByAltText('Company logo')`              | `<img>` and `<area>` elements identified by their `alt` text                       |
| 6th         | `getByTestId('checkout-btn')`               | Elements without a semantic role — requires `data-testid` attribute on the element |
| 7th         | `getByTitle('Close dialog')`                | Icon-only buttons with a `title` attribute                                         |
| Last resort | `page.locator('[data-testid="x"]')`         | When Playwright built-ins cannot target the element                                |

### Remediation

```typescript
// ❌ Breaks on every DOM restructure
await page.click('div.app-wrapper > div.content > form > button.primary');
await page.click('xpath=/html/body/main/div[2]/button[1]');

// ✅ Resilient — survives DOM changes, readable, and accessible
await page.getByRole('button', { name: 'Place Order' }).click();
await page.getByTestId('place-order-btn').click(); // when ARIA role unavailable
```

### Developer Coordination

When no semantic role, visible text, label, or `data-testid` exists on a target element,
flag this to the development team with the following standard request:

> "Please add a `data-testid="[descriptive-name]"` attribute to `[element description]`
> so that automation tests can target it without coupling to DOM structure."

---

## `ScanForExposedSecrets()`

**Purpose**: Prevent credentials, tokens, and environment-specific values from being committed to source control.

### Detection Patterns

| Pattern                               | Signal                                                                                                          | Severity                            |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------- | ------- |
| Hardcoded password                    | `password\s*[:=]\s*['"][^'"]{4,}['"]`                                                                           | 🔴 Blocking                         |
| Hardcoded API key                     | `(api[_-]?key                                                                                                   | apikey)\s*[:=]\s*['"][^'"]{8,}['"]` | 🔴 Blocking                        |
| Bearer token literal in source        | `Bearer\s+[A-Za-z0-9\-._~+/]+=*` inside a `.ts` file                                                            | 🔴 Blocking                         |
| Base64-encoded credential (>40 chars) | `[A-Za-z0-9+/]{40,}={0,2}` on a line containing `Authorization`, `token`, `secret`, `credential`, or `password` | 🔴 Blocking                         |
| Hardcoded base URL string             | `https?://[a-z0-9-]+\.(internal                                                                                 | trimble                             | company\.com)` as a string literal | 🟠 High |
| Hardcoded username string             | `username\s*[:=]\s*['"][^'"]{3,}['"]` in a test body                                                            | 🟠 High                             |
| Hardcoded environment discriminator   | `if (env === 'production')` or `baseUrl = 'https://prod.'`                                                      | 🟡 Medium                           |
| Accidentally staged `.env` file       | `.env`, `.env.local`, `.env.dev`, `.env.stg` appearing in `git diff --name-only` output                         | 🔴 Blocking                         |

### Remediation

```typescript
// ❌ Credential committed to source control
await page.fill('#email', 'qa-user@trimble.com');
await page.fill('#password', 'SuperSecret123!');

// ✅ Credential sourced from environment variable (set in CI secrets or .env — git-ignored)
await page.fill('#email', process.env.TEST_EMAIL!);
await page.fill('#password', process.env.TEST_PASSWORD!);

// ❌ Hardcoded base URL — breaks across environments
await page.goto('https://hcui-dev.trimble.tools/dashboard');

// ✅ Base URL resolved from playwright.config.ts → baseURL
await page.goto('/dashboard'); // Playwright prepends baseURL automatically
```

### Staged `.env` File Check

Before or alongside scanning source code, check the staged file list:

> **Shell requirement:** The command below uses bash syntax (`${VAR}`, `grep`).
> Run in **Git Bash**, **WSL**, or a bash-capable shell.
> PowerShell equivalent: `git diff --name-only "origin/$BASE_BRANCH...HEAD" | Select-String -Pattern '^\.env'`

```bash
git diff --name-only origin/${BASE_BRANCH}...HEAD | grep -E '^\.env'
```

If any `.env*` filename appears in the output, report it as 🔴 Blocking immediately — before reading file contents.

### Configuration Rules

- All credentials must be stored in `.env` files (never committed) or injected as CI secrets
- Ensure `.gitignore` includes: `*.env`, `.env.*`, `.env.local`, `.env.*.local`
- Base URLs must be defined in `playwright.config.ts` under `use.baseURL` per environment
- Access environment config in tests via `process.env.VARIABLE_NAME` — never import config files that embed credentials
- **`.env.example` cross-check (PR Gatekeeper only):** When a new `process.env.NEW_VARIABLE` reference appears in the diff that does not exist anywhere else in the codebase, verify the variable is documented in `.env.example`, `.env.dev.example`, or equivalent. If missing, flag as 🟡 Medium: `"process.env.NEW_VARIABLE is introduced but not documented in .env.example — new developers and CI pipelines will not know to set it."`

---

## `DetectFlakinessPatterns()`

**Purpose**: Identify patterns that cause non-deterministic test outcomes — tests that pass locally and fail in CI, or alternate between pass and fail across identical runs. These are distinct from debug artifacts; the code may look correct but will produce unreliable results at scale.

### Detection Patterns

| Pattern                                          | Signal                                                                                                  | Severity  |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | --------- |
| Time-dependent assertion                         | `new Date()`, `Date.now()`, `.toLocaleDateString()` inside an `expect()` call                           | 🟠 High   |
| Non-deterministic count assertion                | `expect(locator.count()).toBeGreaterThan(0)` without an exact count or a minimum meaningful bound       | 🟡 Medium |
| Assertion on `nth(0)` without an order guarantee | `locator.nth(0)` in an assertion where API response order is not explicitly sorted                      | 🟠 High   |
| Fixed string comparison on dynamic content       | Asserting `.toHaveText('Loading...')` or `.toHaveText('1 second ago')` — content that changes with time | 🟠 High   |
| `test.slow()` without explanatory comment        | Triples the default timeout — masks genuinely slow operations instead of fixing root cause              | 🟡 Medium |

### Why These Cause Flakiness

- **Time-dependent**: CI agents in different time zones or under heavy load produce different date strings.
- **`nth(0)` without order**: REST APIs do not guarantee insertion-order responses unless `sort` is specified. The first item can vary between calls.
- **`toBeGreaterThan(0)`**: On slow CI runners a loading state may momentarily return 0 items before hydration completes.

### Remediation

```typescript
// ❌ Flaky — CI in a different time zone fails
await expect(page.getByTestId('date-label')).toHaveText(new Date().toLocaleDateString());

// ✅ Resilient — use a regex or a fixture-controlled date
await expect(page.getByTestId('date-label')).toHaveText(/\d{2}\/\d{2}\/\d{4}/);

// ❌ Flaky — first item depends on API response order
await expect(page.locator('.result-item').nth(0)).toHaveText('Alpha Inc.');

// ✅ Resilient — filter to the specific item by name
await expect(page.getByRole('row', { name: 'Alpha Inc.' })).toBeVisible();

// ❌ Flaky — count may be 0 during loading
await expect(page.locator('.card').count()).toBeGreaterThan(0);

// ✅ Resilient — wait for a known first item
await expect(page.locator('.card').first()).toBeVisible();
```

---

## `CheckConfigCompliance()`

**Purpose**: Verify that `playwright.config.ts` is correctly configured for the test suite's execution model — particularly for CI reliability, debugging capability, and shared-state safety.

### Scope

Always runs against `playwright.config.ts` in the PR. The Local Auditor runs this only when the config file is in the diff; the PR Gatekeeper always reads it for context.

### Required Settings

| Setting         | Expected Value                                                                               | Severity if Missing/Wrong                                           |
| --------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `retries`       | `isCI ? 2 : 0` (or at minimum `isCI ? 1 : 0`)                                                | 🟠 High — tests with zero retries in CI amplify flakiness           |
| `screenshot`    | `'only-on-failure'` or `'on'`                                                                | 🟡 Medium — without screenshots, CI failures are hard to debug      |
| `video`         | `'retain-on-failure'` or `'on'`                                                              | 🟡 Medium — without video, race condition failures are invisible    |
| `trace`         | `'on-first-retry'` or `'retain-on-failure'`                                                  | 🟡 Medium — without traces, root cause analysis requires re-running |
| `fullyParallel` | Must be `false` when shared mutable test state is detected across specs                      | 🔴 Blocking — parallel workers will collide on shared data          |
| `workers`       | Must match `fullyParallel` setting — `1` when `fullyParallel: false` and shared state exists | 🟠 High                                                             |
| `reporter`      | Must include `'html'` with `outputFolder` pointing to `dist/` (not workspace root)           | 🟡 Medium                                                           |

### Remediation

```typescript
// ❌ No retries in CI — one network hiccup fails the suite permanently
export default defineConfig({
  retries: 0,
  ...
});

// ✅ Retry on CI only — local runs stay fast
export default defineConfig({
  retries: isCI ? 2 : 0,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
  trace: 'on-first-retry',
  ...
});
```

---

## Usage Matrix by Agent

| Function                     | Local Auditor Scope                    | PR Gatekeeper Scope                   |
| ---------------------------- | -------------------------------------- | ------------------------------------- |
| `DetectDebugArtifacts()`     | Changed files only                     | All files in diff                     |
| `AuditAsyncHygiene()`        | Changed files only                     | All files in diff                     |
| `ScanForExposedSecrets()`    | Changed files only                     | All files in diff                     |
| `VerifySelectorRobustness()` | Changed files only                     | All files in diff                     |
| `CheckTestIsolation()`       | Changed files only                     | All files in diff                     |
| `InspectCodeDuplication()`   | Within diff only                       | Diff vs. full codebase                |
| `DetectFlakinessPatterns()`  | Changed files only                     | All files in diff                     |
| `CheckConfigCompliance()`    | `playwright.config.ts` only if changed | Always — reads `playwright.config.ts` |

---

## Output Severity Legend (Shared Across Both Agents)

| Symbol | Label      | PR Local       | PR Gatekeeper    |
| ------ | ---------- | -------------- | ---------------- |
| 🔴     | Blocking   | Do not open PR | Do not merge     |
| 🟠     | High       | Fix before PR  | Fix before merge |
| 🟡     | Medium     | Fix soon       | Track in backlog |
| 💡     | Suggestion | Optional       | Optional         |
