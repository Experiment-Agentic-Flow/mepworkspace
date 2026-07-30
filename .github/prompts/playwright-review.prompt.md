---
agent: 'Playwright Local Auditor'
tools: ['execute', 'read/readFile', 'search/changes']
description: 'Pre-commit hygiene audit for Playwright automation changes — catches debug traces, async mistakes, and secret exposure before a PR is opened'
argument-hint: '[base-branch]'
---

# Playwright Local Review

Run a targeted pre-commit hygiene audit on all local Playwright automation changes before pushing a branch or opening a PR. This prompt invokes the **Playwright Local Auditor** agent.

## Command Usage

```bash
# Audit against the default develop branch
/playwright-review

# Audit against a specific base branch
/playwright-review main

# Audit against a remote tracking branch
/playwright-review origin/release/v2.1
```

**Default base branch**: `develop` (used when no argument is supplied).

---

## What This Checks

Eight static analysis rules from `.github/skills/playwright-static-analyzer/SKILL.md` are applied to every changed Playwright automation file:

| Rule                         | Catches                                                                                                                   | Severity     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `DetectDebugArtifacts()`     | `test.only()`, `it.only()`, `describe.only()`, `test.slow()`, untagged tests, `console.log()`, `page.pause()`, `debugger` | 🔴 / 🟠 / 🟡 |
| `AuditAsyncHygiene()`        | Missing `await` on `click()`, `fill()`, `goto()`, `expect()`, all locator methods, `waitFor*()`                           | 🔴           |
| `ScanForExposedSecrets()`    | Hardcoded passwords, tokens, API keys, base URLs; new `process.env` vars absent from `.env.example`                       | 🔴 / 🟠 / 🟡 |
| `VerifySelectorRobustness()` | Deep CSS chains (3+ levels), absolute XPaths, `nth-child` selectors                                                       | 🔴 / 🟠 / 🟡 |
| `CheckTestIsolation()`       | Shared mutable state, missing `afterEach` cleanup, leaked browser contexts                                                | 🔴 / 🟠      |
| `InspectCodeDuplication()`   | Repeated login flows, navigation setup, assertion blocks (≥ 5 consecutive identical statements)                           | 🟠 / 💡      |
| `DetectFlakinessPatterns()`  | Time-dependent assertions, non-deterministic counts, `nth(0)` without order guarantee                                     | 🟠 / 🟡      |
| `CheckConfigCompliance()`    | `playwright.config.ts` retries, screenshot/video/trace settings, `fullyParallel` alignment                                | 🔴 / 🟠 / 🟡 |

---

## Preflight Checklist

Before running the audit:

- [ ] Confirm you are on your feature branch: `git branch --show-current`
- [ ] Confirm all changes are saved to disk (staged or unstaged — both are scanned)
- [ ] Confirm your tests pass locally at least once before auditing

---

## Interpreting the Verdict

### ✅ PASS

All 🔴 Blocking checks passed. Any 🟠 / 🟡 warnings are noted for your awareness.
You may open your PR. Consider addressing warnings before requesting review.

### 🚫 BLOCK

One or more 🔴 Blocking issues were detected. **Do not open a PR** until every blocking item is resolved.
Fix the issues, then re-run `/playwright-review [base-branch]` to confirm a clean state.

---

## Quick Hygiene Reference

Use this as a mental model before committing. Every item below will trigger a **Blocking** finding:

### Never Commit These

```typescript
// 🔴 Focus block — silently skips all other tests in CI (all three forms are equally dangerous)
test.only('should add item to cart', async ({ page }) => { ... });
it.only('should add item to cart', async ({ page }) => { ... });
describe.only('Cart', () => { ... });

// 🔴 Interactive debugger — blocks CI execution indefinitely
await page.pause();

// 🔴 V8 debugger breakpoint — CI has no attached debugger
debugger;

// 🔴 Missing await — action never executes; test passes falsely
page.click('[data-testid="submit"]');
expect(page.getByRole('heading')).toBeVisible();

// 🟠 Debug output polluting CI logs
console.log('current URL:', await page.url());

// 🔴 Hardcoded credential in source
await page.fill('#password', 'Tr!mble@2024');
```

### Always Use These

```typescript
// ✅ Descriptive test with full async hygiene
test('should display confirmation when order is placed', async ({ page }) => {
  await page.goto('/cart');
  await page.getByRole('button', { name: 'Place Order' }).click();
  await expect(page.getByRole('heading', { name: 'Order Confirmed' })).toBeVisible();
});

// ✅ Credentials from environment — never hardcoded
await page.fill('[data-testid="email-input"]', process.env.TEST_EMAIL!);
await page.fill('[data-testid="password-input"]', process.env.TEST_PASSWORD!);

// ✅ Skipped test with mandatory tracking reference
// TODO(QA-4521): Unskip when backend returns correct 401 on token expiry — Sprint 14
test.skip('should handle expired session edge case', async ({ page }) => {});

// ✅ Resilient selectors — survives UI refactoring
await page.getByRole('button', { name: 'Add to Cart' }).click();
await page.getByLabel('Quantity').fill('2');
await page.getByTestId('checkout-total').waitFor();
```

---

## Selector Quick Reference

Replace brittle selectors with these Playwright-native alternatives:

| Instead of                       | Use                                                       |
| -------------------------------- | --------------------------------------------------------- |
| `div > ul > li:nth-child(2)`     | `getByRole('listitem')` with a name filter                |
| `xpath=/html/body/form/button`   | `getByRole('button', { name: 'Submit' })`                 |
| `#auto_generated_id_123`         | `getByTestId('descriptive-name')`                         |
| `.btn.btn-primary`               | `getByRole('button', { name: 'Place Order' })`            |
| `input[type="text"]` (ambiguous) | `getByLabel('Search')` or `getByPlaceholder('Search...')` |

---

## Test Isolation Quick Reference

```typescript
// ❌ Resources allocated but never cleaned up
test.describe('product search', () => {
  let context: BrowserContext;

  beforeEach(async ({ browser }) => {
    context = await browser.newContext(); // allocated
  });
  // No afterEach — context leaks into the next test
});

// ✅ Explicit lifecycle — every allocation has a paired teardown
test.describe('product search', () => {
  let context: BrowserContext;

  beforeEach(async ({ browser }) => {
    context = await browser.newContext();
  });

  afterEach(async () => {
    await context.close(); // paired teardown
  });
});

// ✅ Even better — use a fixture so Playwright manages the lifecycle
test('searches products', async ({ page }) => {
  // page fixture is created fresh and closed automatically per test
  await page.goto('/products');
  await expect(page.getByRole('list')).toBeVisible();
});
```

---

## Audit Scope

The auditor scans these file types in your local diff:

| File Type              | Pattern                                                          |
| ---------------------- | ---------------------------------------------------------------- |
| Test specs             | `*.spec.ts`, `*.test.ts`                                         |
| Page Objects           | `*.page.ts`                                                      |
| Fixtures               | `*.fixture.ts`                                                   |
| Helpers                | `*.helper.ts`                                                    |
| Any automation TS file | `.ts` files under `tests/`, `e2e/`, `automation/`, `playwright/` |

---

## Next Steps After a Clean Audit

After `/playwright-review` returns **✅ PASS**:

1. Push your branch: `git push origin <your-branch>`
2. Open your PR on Bitbucket
3. Optionally run a peer-perspective review before requesting human review:

```bash
/playwright-pr-review <your-branch-name>
```

This simulates exactly what the **PR Gatekeeper** will report when a peer reviewer audits your PR — including cross-codebase duplication detection and full architectural compliance scoring.

---

## References

- `.github/skills/playwright-static-analyzer/SKILL.md` — full detection rule definitions
- `.github/agents/playwright-local-auditor.agent.md` — agent contract and workflow
- `.github/prompts/playwright-pr-review.prompt.md` — deep architectural peer review prompt
