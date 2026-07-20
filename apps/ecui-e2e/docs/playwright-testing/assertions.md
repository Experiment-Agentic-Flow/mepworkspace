# Playwright Testing — assertion patterns

The ecui-e2e suite is web-first and async-friendly. The patterns below
are what the team prefers — use them as the default; only deviate with
a code comment explaining why.

## 1. Web-first by default

Every Playwright `expect(locator)` matcher polls until
`expect.timeout` (10 s, set in `playwright.config.ts`).

```ts
// Correct — polls automatically.
await expect(page.locator('#title-header-text')).toHaveText(costLibraryName);
await expect(page.getByText(costLibraryName)).toBeVisible({ timeout: 15_000 });
await expect(homePage.content).toBeVisible({ timeout: 30_000 });

// Wrong — single snapshot, no polling.
expect(await page.locator('#content').isVisible()).toBe(true);
```

Override the timeout per-call when the action genuinely needs more
than 10 s (Cognito login, grid hydration):

```ts
await expect(homePage.content).toBeVisible({ timeout: 30_000 });
```

## 2. App shell readiness (`#content`)

ECUI renders the main shell only after Angular and `ecui-layout` finish
bootstrapping. `loginToSite()` already waits for `#content`; repeat the
wait after any subsequent `page.goto()`:

```ts
await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);

await page.goto('/libraries');
await page.locator('#content').waitFor({ state: 'visible' });
```

## 3. Spinner overlay before clicks

The app shows a `twineworkspace-spinner` overlay during data loads.
Pointer events are intercepted while the spinner is visible. Wait for it
to clear before clicking interactive elements:

```ts
await page.locator('.spinner-container').waitFor({ state: 'hidden', timeout: 30_000 });
await page.locator('[title="Settings"]').click();
```

Never use `page.waitForTimeout()` as a substitute — ESLint
`playwright/no-wait-for-timeout` is set to `error` in this project.

## 4. `expect.poll` for value-based assertions

Use when the assertion reads a value through a function (input value,
parsed JSON, computed total) rather than a Locator state:

```ts
await expect.poll(async () => editModal.nameInput.inputValue()).toBe(form.name);

await expect.poll(async () => grid.rowByName(name).count(), { timeout: 30_000 }).toBeGreaterThan(0);
```

## 5. `waitForResponse` BEFORE the action

Always register the listener before the gesture that triggers the
network request — otherwise the response can return before the
listener subscribes.

```ts
// Correct ordering.
const postResponse = page.waitForResponse(
  (r) => r.url().includes('/costlibraries/libraries') && r.request().method() === 'POST' && r.ok(),
  { timeout: 30_000 }
);
await page.getByRole('button', { name: 'Create', exact: true }).click();
const created = (await (await postResponse).json()) as { id: string };

// Wrong — race condition.
await page.getByRole('button', { name: 'Create', exact: true }).click();
const postResponse = await page.waitForResponse(/* … */); // may hang
```

In both patterns the `method()` check is non-negotiable — it filters
out the CORS preflight `OPTIONS`.

## 6. Dynamic URL navigation

When the app navigates to a resource-specific URL after creation, use a
`waitForURL` predicate rather than a static string:

```ts
await page.waitForURL((url) => {
  const path = url.pathname;
  return path.includes('/libraries/costs/') && !path.endsWith('/create');
});
```

Extract server-assigned IDs from the URL with a precise regex capture
group:

```ts
const idMatch = new URL(page.url()).pathname.match(/\/libraries\/costs\/([a-f0-9-]{36})/);
costLibraryId = idMatch?.[1] ?? null;
expect(costLibraryId, 'Expected a valid UUID cost library ID in the URL').toBeTruthy();
```

Validate captured IDs before using them in cleanup:

```ts
if (costLibraryId && /^[a-f0-9-]+$/.test(costLibraryId)) {
  await api.deleteCostLibrary(costLibraryId);
}
```

## 7. Capture-and-clean

UI tests that create resources should capture the server-assigned ID
(from the URL or from an intercepted POST response) and delete it in
`afterEach`. Cleanup runs even when the test fails.

```ts
let costLibraryId: string | null = null;

test.beforeEach(() => {
  costLibraryId = null;
});

test.afterEach(async ({ costLibrariesApi }) => {
  if (CostLibrariesPage.isValidCostLibraryId(costLibraryId)) {
    try {
      await costLibrariesApi.deleteCostLibrary(costLibraryId);
    } catch (e) {
      console.error(
        `[afterEach] Failed to delete cost library "${costLibraryId}": ` +
          `${e instanceof Error ? e.message : String(e)}`
      );
    }
  }
});
```

Use `costLibrariesApi` from `fixtures/index.ts` in `afterEach` — it reads
the bearer token from `AUTH_FILE` via `extractBearerToken()`.

## 8. Page lifecycle in `afterEach`

Close the page only when the test passed or was skipped. Closing on
failure would discard trace/screenshot artifacts before Playwright's
teardown runs:

```ts
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === 'passed' || testInfo.status === 'skipped') {
    await page.close();
  }
});
```

## 9. Skip vs. fixme vs. fail

| Situation                                             | Use                            |
| ----------------------------------------------------- | ------------------------------ |
| Test is logically irrelevant in this run              | `test.skip(condition, reason)` |
| Test is blocked on an external bug                    | `test.fixme(true, "reason")`   |
| Test is expected to fail; want to know when it passes | `test.fail()`                  |

## 10. What NOT to assert

- Don't assert against console output.
- Don't assert against CSS pixel values, computed colors, or font metrics.
- Don't assert on internal NgRx state via `page.evaluate()` in committed tests.
- Don't use `page.waitForLoadState('networkidle')` — unreliable on Angular + Wijmo.

## 11. Soft assertions in cleanup

When cleanup cannot proceed, use `expect.soft()` so the primary test
failure is preserved while still surfacing cleanup problems:

```ts
} catch (e) {
  expect.soft(
    null,
    `[afterEach] Failed to delete cost library: ${e instanceof Error ? e.message : String(e)}`
  ).toBeNull();
}
```

Cleanup failures should be logged at `console.error`, not `console.warn`.
