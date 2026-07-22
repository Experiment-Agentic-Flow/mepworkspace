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
await expect.poll(async () => editModal.nameInput.inputValue()).toBe(form.name);
await expect.poll(async () => editModal.descriptionInput.inputValue()).toBe(form.description);

// Audit trail row count.
await expect.poll(async () => auditTrail.rowByDescription(description).count(), { timeout: 30_000 }).toBeGreaterThan(0);

// Audit trail cell text.
await expect
  .poll(async () => {
    const cell = await auditTrail.cellOnRow(description, 'itemDescription');
    return (await cell.innerText()).trim();
  })
  .toBe(description);
```

## 3. `waitForResponse` BEFORE the action

Always register the listener before the gesture that triggers the
network request — otherwise the response can return before the
listener subscribes and Playwright will wait the full timeout for a
request that already happened.

```ts
// Correct ordering.
const postResponse = page.waitForResponse(
  (r) => r.url().includes('/tc/api/2.0/projects') && r.request().method() === 'POST' && r.ok(),
  { timeout: 30_000 }
);
await createModal.clickCreate();
const created = (await (await postResponse).json()) as IProject;

// Wrong — race condition.
await createModal.clickCreate();
const postResponse = await page.waitForResponse(/* … */); // may hang
```

Two valid patterns exist in this suite for where the status check
lives. Pick by failure ergonomics, not by habit.

**Pattern A — status IN the predicate** (preferred for
"non-2xx is implausible" endpoints, e.g. TC project create):

```ts
const postResponse = page.waitForResponse(
  (r) => r.url().includes('/tc/api/2.0/projects') && r.request().method() === 'POST' && r.ok(),
  { timeout: 30_000 }
);
await createModal.clickCreate();
```

Use when a 4xx from the same endpoint is implausible for application
reasons (e.g. infra-only failure modes). The status check filters out
preflights and any unrelated 4xx that might satisfy URL + method.
`create-project.spec.ts` uses this pattern.

**Pattern B — status OUT of the predicate, checked after `await`**
(preferred for endpoints whose 4xx body carries actionable error info,
e.g. the takeoff-orchestrator create):

```ts
// URL + method only — NOT status. Including status in the predicate
// would mean a 4xx (validation / auth error) never satisfies it and
// the test emits a generic 30 s timeout instead of the actual HTTP
// error.
const createLineItemResponse = page.waitForResponse(
  (r) => /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(r.url()) && r.request().method() === 'POST',
  { timeout: 60_000 }
);
await takeoffPanel.clickCommit();

const response = await createLineItemResponse;
if (!response.ok()) {
  const body = await response.text().catch(() => '<unreadable body>');
  throw new Error(
    `POST /estimatelineitem/.../components/create returned ` + `${response.status()} ${response.statusText()} — ${body}`
  );
}
```

Every takeoff spec (`estimate-item-takeoff`, `estimate-item-takeoff-length`,
`estimate-assembly-takeoff`, `estimate-trade-service-item-takeoff`,
`estimate-custom-library-item-takeoff`) uses Pattern B with that exact
rationale comment. The failure diagnostic is the difference: a 4xx
under Pattern A becomes `waitForResponse: Timeout 30000ms exceeded`;
the same 4xx under Pattern B becomes
`POST /... returned 400 Bad Request — {"errors":["unitPrice must be >= 0"]}`.

In both patterns the `method()` check is non-negotiable — it filters
out the CORS preflight `OPTIONS`.

## 4. Capture-and-clean

UI tests that create resources should capture the server-assigned ID
from the network response and delete it in `afterEach`. Cleanup runs
even when the test fails.

The pattern has **two halves** — both are required:

```ts
let createdProjectId: string | undefined;

// Belt-and-braces: reset before each test so a failure that throws
// BEFORE the `createdProjectId = created.id;` line cannot let the
// NEXT test inherit a stale id and DELETE the wrong project. Every
// takeoff spec in the suite applies this reset for the same reason.
test.beforeEach(() => {
  createdProjectId = undefined;
});

test.afterEach(async ({ projectsApi }) => {
  if (createdProjectId) {
    await projectsApi.deleteProject(createdProjectId);
    createdProjectId = undefined;
  }
});

test('…', async ({ page }) => {
  const post = page.waitForResponse(/* … */);
  await modal.clickCreate();
  const created = (await (await post).json()) as IProject;
  // Assign ONLY after the response is known good — see the
  // `expect(created.id).toBeTruthy()` pattern in the takeoff specs.
  createdProjectId = created.id;
  // …
});
```

Cleanup failures inside the `afterEach` should be logged at
`console.error`, not `console.warn` — CI log dashboards collapse
warn-level lines and a leaked resource is operator-noticeable noise
that should rise to the top of the run summary.

For worker-scoped resources, do the cleanup in the fixture's
`finally` block, not in `afterEach` — see the
`sharedTakeoffEstimate` example in
[examples.md](examples.md#worker-scoped-resource-fixture).

## 5. Modal identity check — current limitation

The team would like a `toHaveAccessibleName("Create Project")`
style sanity check before filling a Create / Edit modal — but the
HCUI dialog markup no longer propagates the heading text onto the
`role="dialog"` element's accessible name (the heading still
renders as a visible `<h2>`, just not via `aria-labelledby` on the
dialog). The earlier check was removed from `create-project.spec.ts`
for exactly that reason; see the comment block at the call site.

Use the method that opened the modal as the implicit identity check
(`openCreateModal` vs `openEditModalFor`), and if you genuinely need
a defensive identity assertion, locate the visible heading instead:

```ts
const createModal = await projectsPage.openCreateModal();
// Optional explicit identity check — heading visibility, not
// dialog accessible name.
await expect(createModal.headingCreate).toBeVisible();
await createModal.fillForm(fields);
```

If a future HCUI upgrade restores `aria-labelledby` on the dialog,
revert to the cheaper `toHaveAccessibleName` assertion and update
this section.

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
    await row.waitFor({ state: 'visible', timeout: 15_000 });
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
await expect.poll(async () => editModal.startDateInput.inputValue()).toBe(expectedServerStart);
```

The `formatIsoDateAsMmDdYyyy` helper is in `create-project.spec.ts`.

## 8. Skip vs. fixme vs. fail

| Situation                                                                  | Use                            |
| -------------------------------------------------------------------------- | ------------------------------ |
| Test is logically irrelevant in this run (e.g. browser-specific)           | `test.skip(condition, reason)` |
| Test is implemented but blocked on an external bug; should pass once fixed | `test.fixme(true, "reason")`   |
| Test is currently expected to fail; want to know when it starts passing    | `test.fail()`                  |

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

## 11. Audit-trail row verification — `verifyRowFromBackend`

Section 2 above shows the legacy pattern: a `expect.poll` per cell
against `AuditTrailGridPage.getCellValuesForRow`. As of HON-38344,
audit-trail verification has a dedicated, data-driven validator that
should be the default for any new spec:

```ts
const auditTrail = await estimatePage.openAuditTrailTab();
await auditTrail.verifyRowFromBackend(created, {
  extraInvariants: { catalog: 'Trade Service' },
});

// Optional, follow-up assertion when the spec also needs the WBS
// "not auto-tagged" contract.
await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });
```

`verifyRowFromBackend(lineItem, opts?)` (in
`src/pages/audit-trail-grid.page.ts`) compares the audit-trail row
against the `IEstimateLineItem` returned by the create-POST. It is
the single entry point for row-level audit-trail assertions.

### What it asserts

- **Coverage is driven by `BACKEND_TO_GRID_FIELD`** in
  `src/pages/audit-trail-fields.ts` — the single source of truth for
  which backend fields the validator compares against which grid
  columns (~20 columns by default for HON-38344). To extend coverage,
  edit that map; do NOT add per-spec inline field lists.
- **Cardinality guard.** Asserts exactly one matching row exists.
  Catches the "regression that takes off the same item twice"
  failure class that a `findRowIndex` first-match silently misses.
  The cardinality assertion runs AFTER the value-match poll has
  settled, closing a TOCTOU window where a stale duplicate could
  satisfy the count check before the new row hydrates.
- **Null-text vs null-numeric policy** (see the policy block at the
  top of `audit-trail-fields.ts`):
  - Text-typed null/undefined backend values → asserted as `""` in
    the grid (the "null → empty cell" rendering contract is itself
    verified, loudly failing if the UI ever switches to `"N/A"` or
    `"(blank)"`).
  - Numeric-typed null/undefined backend values → silently skipped.
    No probe-verified contract exists yet for how the grid renders
    null numerics; treating null as "unverified" prevents a silent
    pass against an inferred zero. To start asserting a previously-
    null numeric column, populate it via test setup or promote it
    to `SETUP_INVARIANT_EXPECTATIONS`.
- **`extraInvariants`** is the escape hatch for UI-translated columns
  whose value is not derivable from the response body. The canonical
  example is the `catalog` column — its value comes from the
  catalog-provider dropdown the test selected (e.g. `"Trade Service"`,
  `"Custom Library"`), not from any field in the POST response.

### What it does NOT cover

- **WBS columns** (`workBreakdown1`..`workBreakdown6`) are
  intentionally absent from `BACKEND_TO_GRID_FIELD` because their
  values are per-customer and not deterministic. Use the sibling
  `expectWbsCellsEmpty(lineItem, { timeout })` to assert the "no
  auto-tag" contract on those columns when relevant.
- **Hidden columns** (`metadata.createdDate` and similar): would
  need column-picker enablement first.

### When the legacy `expect.poll` per cell pattern is still OK

If you are not checking an audit-trail row — e.g. polling a single
input value after a save, or watching a totals cell update — the
generic `expect.poll(async () => …)` pattern from §2 remains
correct. `verifyRowFromBackend` is specialised to the audit-trail
grid + `IEstimateLineItem` shape; everything else uses §2.
