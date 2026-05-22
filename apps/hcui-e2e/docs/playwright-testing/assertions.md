# Playwright Testing — assertion patterns

The hcui-e2e suite is web-first and async-friendly. The patterns below
are what the team prefers — use them as the default; only deviate with
a code comment explaining why.

## 1. Web-first by default

Every Playwright `expect(locator)` matcher polls until
`expect.timeout` (10 s, set in `playwright.config.ts`).

```ts
// Correct — polls automatically.
await expect(modal.nameInput).toBeVisible();
await expect(grid.row(name)).toBeVisible({ timeout: 15_000 });
await expect(toast).toBeHidden();

// Wrong — single snapshot, no polling.
expect(await modal.nameInput.isVisible()).toBe(true);
```

Override the timeout per-call when the action genuinely needs more
than 10 s (grid hydration, network round-trips):

```ts
await expect(projectsPage.projectByName(name)).toBeVisible({
  timeout: 15_000,
});
```

## 2. `expect.poll` for value-based assertions

Use when the assertion reads a value through a function (cell text,
parsed JSON, computed total) rather than a Locator state. Each cell
gets its own poll so partial hydration doesn't fail the whole snapshot.

```ts
// Each cell retries through the modal's bind-and-render cycle.
await expect.poll(async () => editModal.nameInput.inputValue())
  .toBe(form.name);
await expect.poll(async () => editModal.descriptionInput.inputValue())
  .toBe(form.description);

// Audit trail row count.
await expect.poll(
  async () => auditTrail.rowByDescription(description).count(),
  { timeout: 30_000 }
).toBeGreaterThan(0);

// Audit trail cell text.
await expect.poll(
  async () => {
    const cell = await auditTrail.cellOnRow(description, "itemDescription");
    return (await cell.innerText()).trim();
  }
).toBe(description);
```

## 3. `waitForResponse` BEFORE the action

Always register the listener before the gesture that triggers the
network request — otherwise the response can return before the
listener subscribes and Playwright will wait the full timeout for a
request that already happened.

```ts
// Correct ordering.
const postResponse = page.waitForResponse(
  (r) =>
    r.url().includes("/tc/api/2.0/projects") &&
    r.request().method() === "POST" &&
    r.ok(),
  { timeout: 30_000 }
);
await createModal.clickCreate();
const created = (await (await postResponse).json()) as IProject;

// Wrong — race condition.
await createModal.clickCreate();
const postResponse = await page.waitForResponse(/* … */);    // may hang
```

Always include both `method()` and a status check (`r.ok()` or
`r.status() >= 200 && r.status() < 300`) — without them, an unrelated
preflight or 4xx response can satisfy the predicate and the test
passes for the wrong reason.

## 4. Capture-and-clean

UI tests that create resources should capture the server-assigned ID
from the network response and delete it in `afterEach`. Cleanup runs
even when the test fails.

```ts
let createdProjectId: string | undefined;

test.afterEach(async ({ projectsApi }) => {
  if (createdProjectId) {
    await projectsApi.deleteProject(createdProjectId);
    createdProjectId = undefined;
  }
});

test("…", async ({ page }) => {
  const post = page.waitForResponse(/* … */);
  await modal.clickCreate();
  const created = (await (await post).json()) as IProject;
  createdProjectId = created.id;
  // …
});
```

For worker-scoped resources, do the cleanup in the fixture's
`finally` block, not in `afterEach`.

## 5. Modal accessible-name as a sanity check

Before filling a Create / Edit modal, assert the dialog's accessible
name matches what you expect. Cheap insurance against the form
reloading in the wrong mode.

```ts
const modal = await projectsPage.openCreateModal();
await expect(modal.modal).toHaveAccessibleName("Create Project");
await modal.fillForm(fields);
```

## 6. Grid-row visibility with reload-and-poll

Connect listing endpoints can lag behind a freshly-created resource
on cold environments. Use a loop with `waitFor` + `goto()` rather
than a single `expect(...).toBeVisible({ timeout: 60_000 })` so the
reload itself triggers a fresh API call:

```ts
const row = projectsPage.projectByName(name);
let visible = false;
for (let attempt = 1; attempt <= 6 && !visible; attempt++) {
  try {
    await row.waitFor({ state: "visible", timeout: 15_000 });
    visible = true;
  } catch {
    if (attempt < 6) await projectsPage.goto();
  }
}
if (!visible) {
  throw new Error(`Row "${name}" did not appear after 6 reload attempts`);
}
```

## 7. UTC date round-trip

The HCUI date pickers store dates in UTC and re-display the UTC date
portion. A user in UTC+N typing "05/11/2026" sees "05/10/2026" after
save. Round-trip-assert against the server-stored representation, not
the local-typed string:

```ts
const expectedServerStart = formatIsoDateAsMmDdYyyy(created.startDate);
await expect.poll(async () => editModal.startDateInput.inputValue())
  .toBe(expectedServerStart);
```

The `formatIsoDateAsMmDdYyyy` helper is in `CreateProject.spec.ts`.

## 8. Skip vs. fixme vs. fail

| Situation | Use |
|-----------|-----|
| Test is logically irrelevant in this run (e.g. browser-specific) | `test.skip(condition, reason)` |
| Test is implemented but blocked on an external bug; should pass once fixed | `test.fixme(true, "reason")` |
| Test is currently expected to fail; want to know when it starts passing | `test.fail()` |

`test.fixme` is the right call when shipping a partial implementation
behind a documented blocker — a passing run with a fixme'd test
surfaces a flag to revisit, not a false-green.

## 9. What NOT to assert

- Don't assert against console output. Console logs are noise.
- Don't assert against CSS pixel values, computed colors, or
  font metrics — DevExtreme themes change without warning.
- Don't assert on internal NgRx state via `page.evaluate()` —
  brittle and mostly redundant with web-first assertions on the
  rendered DOM. The single justified case is debugging a flake; if
  it stays in a committed test, it's a smell.

## 10. Resilient Click for DevExtreme grids

A bare `await row.dblclick()` is the single biggest source of
flake in this suite. Three failure modes stack on top of each other:

1. **Spinner-overlay race** — the grid host renders
   `<mep-spinner-background>` while `isBusy()` is true. Playwright's
   synthetic dblclick fires two clicks back-to-back; the first toggles
   `isBusy()`, the second hits the overlay, and `dxdblclick` is never
   raised.
2. **Virtual rendering** — DevExtreme materialises rows lazily.
   A row that exists in the data source may not yet have a DOM node
   at the bounding box Playwright targets.
3. **Resolver / guard first-emission** — most downstream routes
   guard on NgRx state (`selectedEstimate$`, `customerForestId`,
   etc.). If the gesture fires before the bootstrap chain has
   populated those slices, the resolver completes silently and the
   router cancels the navigation.

The fix is the `BasePage.resilientDblClickRow(rowLocator,
expectedUrlPattern, label, timeoutMs?)` helper. It:

- registers the URL listener BEFORE the gesture (race-prevention,
  see §3 of this document),
- forces the row into the viewport (defeats virtual rendering and
  spinner overlays),
- emits a single "prime" click + 100 ms pace + dblclick (DevExtreme
  needs the row to be in `selected` state before `dxdblclick` is
  honoured on some builds),
- throws a diagnostic-rich error including the final URL on timeout,
  so a healing run has signal to triage from instead of a generic
  `waitForURL: Timeout 60000ms exceeded`.

```ts
// In a POM that extends BasePage:
async goToEstimate(name: string): Promise<void> {
  const row = this.grid
    .locator(".dx-data-row")
    .filter({ hasText: name })
    .first();

  await this.resilientDblClickRow(
    row,
    /\/(estimate-takeoff|graphical-takeoff|takeoff-options)/,
    `goToEstimate(${name})`
  );
}
```

The `expectedUrlPattern` is matched against `URL.pathname`, so pass
an alternation when several landings are valid (e.g. the takeoff
route family). The `label` argument is included verbatim in the
timeout error so the failing call site is obvious without a stack
trace.

This is the only sanctioned use of `page.waitForTimeout` in the
entire suite — see [README.md](README.md) anti-patterns. If you're
adding a new POM that drives a navigation via a grid dblclick, do
NOT hand-roll the gesture: extend the helper if its contract is
insufficient, and surface the new variant here.
