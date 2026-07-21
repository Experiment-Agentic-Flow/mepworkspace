# Playwright Testing — hcui-e2e

End-to-end testing reference for `apps/hcui-e2e`. This document captures the
suite's existing conventions so newly-authored tests look like the ones
humans wrote, not generic Playwright boilerplate.

## When to use this guide

When adding or reviewing a `.spec.ts`, POM, fixture, or API client under
`apps/hcui-e2e`, or when answering how the EstMep suite is wired.

## Quick reference

| Topic               | Path                                                        |
| ------------------- | ----------------------------------------------------------- |
| Playwright config   | `apps/hcui-e2e/playwright.config.ts`                        |
| Global setup        | `apps/hcui-e2e/src/core/configuration/global-setup.ts`      |
| Auth worker fixture | `loggedInContext` in `apps/hcui-e2e/src/fixtures/index.ts`  |
| Storage state file  | `apps/hcui-e2e/.auth/ProjectOwner.json` (gitignored)        |
| Resolved env        | `apps/hcui-e2e/.auth/resolved-config.json` (gitignored)     |
| Env JSONs           | `apps/hcui-e2e/config/environments/{Dev,Stg,Local}Env.json` |
| Active env switch   | `apps/hcui-e2e/config/app-execution-env.json`               |
| Fixtures (custom)   | `apps/hcui-e2e/src/fixtures/index.ts`                       |
| Fixtures (auth/env) | `apps/hcui-e2e/src/core/configuration/fixtures.ts`          |
| POMs                | `apps/hcui-e2e/src/pages/*.page.ts`                         |
| API clients         | `apps/hcui-e2e/src/apis/<resource>/<resource>.ts`           |
| Spec files          | `apps/hcui-e2e/src/tests/est-mep/*.spec.ts`                 |
| Seed files          | `apps/hcui-e2e/src/tests/est-mep/*.seed.spec.ts`            |
| Types               | `apps/hcui-e2e/src/core/configuration/types.ts`             |

## How to run

```bash
# From apps/hcui-e2e:
npx playwright test                                     # all hcui-e2e specs, dev env
npx playwright test --project EstMep-ProjectOwner       # only EstMep specs
npx playwright test --grep "<title fragment>"           # filter by test title
npx playwright test --headed                            # headed (auto-set off CI)
$env:TARGET_ENV='stg'; npx playwright test              # PowerShell: switch env to stg
TARGET_ENV=stg npx playwright test                      # bash equivalent

# Force a fresh Cognito login (token expired / pipeline run):
$env:PLAYWRIGHT_FORCE_REAUTH='1'; npx playwright test
```

## Architecture pillars

### 1. Configuration (Azure App Config + Key Vault)

`global-setup.ts` runs once per `npx playwright test` invocation. It reads
`config/app-execution-env.json` to pick an env (or `TARGET_ENV` if set),
loads the matching `<Env>Env.json`, then calls
`ConfigurationHelper.resolveCredentials()` to fill in user names / passwords
and any `*ApiBaseUrl` keys from Azure App Config. The fully-resolved
config is written to `.auth/resolved-config.json`. Worker fixtures read it
via the `envConfig` worker fixture in `src/core/configuration/fixtures.ts` —
**never re-resolve credentials inside a test**.

When adding a new API base URL:

1. Add the literal key to both `dev-env.json` and `stg-env.json`.
2. Add the matching field to `IEnvironmentConfiguration` in
   `src/core/configuration/types.ts`.
3. Add the parse-and-map line in `ConfigurationHelper.mapEnvironmentConfig()`.
4. Read it via `envConfig.<keyName>` in fixtures, never via
   `process.env.<X>` and never via `ConfigurationHelper.environmentConfiguration`
   inside a test.

### 2. Auth (live Cognito UI login, worker-scoped)

Auth runs in two phases:

1. **Process-once: `global-setup.ts`** (referenced from
   `playwright.config.ts::globalSetup`). Resolves the env config + Azure
   credentials and writes `.auth/resolved-config.json`. Does NOT perform
   a UI login — credential resolution only.
2. **Worker-once: the `loggedInContext` worker fixture** in
   `src/fixtures/index.ts`. Drives the real Cognito sign-in form
   through a live BrowserContext that stays alive for the worker's
   lifetime, then waits until the post-login bootstrap chain
   (auth/identity/permissions/license/customer-forest) has actually
   completed (toolbar "Create Estimate" button ENABLED, not just
   visible). The live context is handed to every test in that worker.

The earlier design used a `storageState` replay file produced by an
`auth.setup.ts` setup project. That file (and the setup project) were
removed because cookies + localStorage came back on context reload but
the IN-MEMORY NgRx slices populated by login-time effects did not, and
the takeoff route resolver silently cancelled. See the `loggedInContext`
fixture's JSDoc in `fixtures/index.ts` for the full rationale (kept
in-code because it explains the "why" of the current design).

`loggedInContext` also writes the resulting storageState to
`AUTH_FILE` (`.auth/ProjectOwner.json`) as a side effect, so the
per-test API client fixtures (`projectsApi`, `estimatesApi`) can read
the bearer token from disk via `extractBearerToken(AUTH_FILE)` (see
`src/auth/token-helper.ts`). `AUTH_FILE` is gitignored. Never commit
it. Never log its contents.

### 3. Fixtures (composition of three layers)

```
@playwright/test base
   └─ src/core/configuration/fixtures.ts   ← envConfig + getLogin (worker-scoped)
        └─ src/fixtures/index.ts           ← projectsApi, estimatesApi,
                                              sharedTakeoffEstimate (worker-scoped)
```

Specs always import `test` and `expect` from `src/fixtures/index.ts`, never
directly from `@playwright/test`:

```ts
import { test, expect } from '../../fixtures/index';
```

Per-test API client fixtures
bearer token from disk on each setup; worker-scoped resource fixtures
(`sharedTakeoffEstimate`) build a separate `apiRequest.newContext()` that
outlives any single test and is disposed in teardown.

When adding a destructive API fixture, gate it through the
`assertNonProdHost(apiBaseUrl, fixtureName)` helper in `fixtures/index.ts`
so a misconfigured environment can never POST/DELETE against prod.

### 4. POMs (BasePage-derived)

Every POM extends `BasePage` (`src/pages/base.page.ts`) and:

- Constructor takes `Page`; declares `readonly` Locator fields built once.
- `abstract goto()` — every POM either implements it or, for modals
  reachable only by parent gestures, throws with a contract message
  (see `ProjectModalPage.goto()` for the canonical example).
- Provides `expectVisible()` or `waitForReady()` — a single readiness
  proxy for the page's "ready for input" state.
- Returns child POMs from action methods (e.g.
  `projectsPage.openCreateModal()` returns a `ProjectModalPage` whose
  visibility has already been awaited).

#### Locator priority (strict)

1. **Static IDs / `data-testid`** — `page.getByTestId('id')` or
   `page.locator('[data-testid="id"]')`. Required for DevExtreme / Wijmo
   widgets that lack ARIA roles.
2. **User-facing semantics** — `page.getByRole()`, `page.getByLabel()`,
   `page.getByPlaceholder()`, `page.getByText()`.
3. **Stable semantic CSS** — `page.locator('.well-known-class')` only
   when 1 and 2 are not available.

Forbidden: deep CSS selectors (`div > span > .x`), XPath, positional
indexing — except when accessible names genuinely collide (e.g. two
`combobox name="mm/dd/yyyy"` date pickers in the same modal). When you
must go positional, document the order in a comment and add a `FIXME`
linking the ticket that should add `aria-label` upstream.

### 5. API clients (Playwright `APIRequestContext`, no axios)

Every resource gets a class under `src/apis/<resource>/<resource>.ts`
following the `projects.ts` template:

- Constructor: `(request: APIRequestContext, bearerToken: string, apiBaseUrl: string)`.
- Private `authHeaders` getter, private `assertOk(response, context)` helper.
- One method per endpoint, returns the typed payload (`IProject`, `IEstimate`).
- 401 errors include a hint about deleting `.auth/ProjectOwner.json`
  and re-running with `PLAYWRIGHT_FORCE_REAUTH=1` (see `Projects.ts::assertOk`).

Asynchronous orchestrator endpoints (saga pattern) need a polling helper
in the client itself, not in the test — see
`Estimates.ts::waitForEstimateByName` for the canonical implementation
(202 Accepted → poll listing endpoint until the resource appears).

### 6. Naming conventions

| File          | Pattern                                       | Example                                                                                |
| ------------- | --------------------------------------------- | -------------------------------------------------------------------------------------- |
| Feature seed  | `<feature>.seed.spec.ts`                      | `estimate.seed.spec.ts`, `create-project.seed.spec.ts`, `create-estimate.seed.spec.ts` |
| API-only test | `<feature>.spec.ts` (uses `projectsApi` etc.) | `project.spec.ts`                                                                      |
| UI test       | `<feature>.spec.ts`                           | `create-project.spec.ts`                                                               |
| POM           | `<page-kebab>.page.ts`                        | `projects.page.ts`                                                                     |
| API client    | `<resource>/<resource>.ts`                    | `projects/projects.ts`                                                                 |
| Type          | added to `core/configuration/types.ts`        | `IProject`, `IEstimate`                                                                |

Seed files bootstrap a canonical "starting state" for a UI scenario
family — e.g. `estimate.seed.spec.ts` lands the user on
`/estimate-takeoff` for a fresh worker-scoped estimate, which every
takeoff-related UI spec then drives. Add a new seed only when the
scenario starts from a state no existing seed covers.

### 7. Assertion patterns

The big ones (full code samples in [assertions.md](assertions.md)):

- **Web-first by default**: `await expect(locator).toBeVisible()` —
  Playwright polls for `expect.timeout` (10 s, set in
  `playwright.config.ts`). Never `if (await locator.isVisible())`.
- **`expect.poll` for grid hydration**: when reading a value through a
  function (DevExtreme cell innerText, JSON parsed from a network
  response), wrap the read in `expect.poll(async () => …).toBe(value)`.
  Each cell gets its own poll so partial hydration doesn't fail the
  whole snapshot — pattern from the HON-38228 review.
- **`waitForResponse` BEFORE the click**: register the listener, _then_
  click — never the other way around (race-prevention pattern):

  ```ts
  const created = page.waitForResponse(/* … */);
  await modal.clickCreate();
  const body = await (await created).json();
  ```

- **Capture POST response IDs for cleanup**: store the resource id in a
  `let createdProjectId` outside the test fn, delete it in `afterEach`
  via the API fixture so cleanup runs even on test failure.
- **Resilient Click for grids**: a raw `await row.dblclick()` followed
  by `await page.waitForURL(...)` is unreliable on DevExtreme grids
  (spinner overlay swallows clicks, virtual rows are not yet
  materialised, NgRx-gated route resolvers cancel on first emission).
  Always go through `BasePage.resilientDblClickRow(row, urlPattern,
label)` for any grid row that triggers a navigation. See
  [assertions.md §10](assertions.md) and
  `all-estimates.page.ts::goToEstimate` for the reference call site.
- **Never `page.waitForTimeout()`**. Use locator readiness, network
  events, or `expect.poll`. The single exception is the 100 ms pacing
  inside `BasePage.resilientDblClickRow` — and that's the only
  sanctioned use in the suite. If you find yourself reaching for
  `waitForTimeout` in a POM or spec, the answer is almost always to
  add a `waitForResponse` listener BEFORE the gesture instead.

## Generating a new test (workflow)

Copy this checklist and tick off as you go:

```
- [ ] Read existing tests in src/tests/est-mep/ to find the closest pattern
- [ ] Identify or create a seed file for the starting state
- [ ] Add types to core/configuration/types.ts (readonly fields)
- [ ] Add or extend an API client under src/apis/<resource>/
- [ ] Add or extend POMs under src/pages/ (extend BasePage)
- [ ] Add or extend a fixture in fixtures/index.ts (per-test or worker-scoped)
- [ ] Write the spec under src/tests/est-mep/<feature>.spec.ts
- [ ] Add waitForResponse listeners BEFORE the action they observe
- [ ] Use afterEach for cleanup via the API client (idempotent)
- [ ] Run on dev: npx playwright test --project EstMep-ProjectOwner
- [ ] Run on stg: $env:TARGET_ENV='stg'; npx playwright test ...
- [ ] Verify ReadLints on every touched file
```

Skeleton for a new spec:

```ts
import { test, expect } from '../../fixtures/index';
import { MyPage } from '../../pages/my-page.page';

test.describe('My feature (UI)', () => {
  let createdId: string | undefined;

  test.afterEach(async ({ projectsApi }) => {
    if (createdId) {
      await projectsApi.deleteProject(createdId);
      createdId = undefined;
    }
  });

  test('does the thing', async ({ page }) => {
    const myPage = new MyPage(page);
    await myPage.goto();
    await myPage.waitForReady();

    const post = page.waitForResponse(
      (r) => r.url().includes('/tc/api/2.0/projects') && r.request().method() === 'POST' && r.ok()
    );
    await myPage.clickPrimary();
    const body = (await (await post).json()) as { id: string };
    createdId = body.id;

    await expect(myPage.successToast).toBeVisible();
  });
});
```

## Anti-patterns

- `import { test } from "@playwright/test"` in a spec — use
  `fixtures/index.ts`. The base import bypasses every custom fixture.
- `page.waitForTimeout(N)` — flaky and slow. Use web-first
  assertions, `waitForResponse`, or `expect.poll`.
- Reading `ConfigurationHelper.environmentConfiguration` inside a
  test — that bypasses the cached `resolved-config.json`. Always go
  through `envConfig`.
- Hard-coding bearer tokens, user IDs, or tenant strings in a spec —
  read from `extractBearerToken(AUTH_FILE)` /
  `readUserApplicationSettings(AUTH_FILE)`.
- Creating an `APIRequestContext` inline inside a test — use a
  fixture so the prod-host guard runs and the context is disposed.
- Targeting prod hostnames from a destructive fixture — the
  `assertNonProdHost` helper exists to prevent this.
- Asserting a single grid cell with one snapshot — wrap in
  `expect.poll` so the assertion retries through grid hydration.
- Raw `await row.dblclick()` on a DevExtreme grid that triggers
  navigation. Use `BasePage.resilientDblClickRow(row, urlPattern,
label)` instead — it primes the row, paces the gesture past the
  spinner overlay, and surfaces a diagnostic-rich error if the
  expected route never lands. See [assertions.md §10](assertions.md).
- Committing `.auth/`, `test-results/`, `dist/playwright-report/`,
  or any storageState JSON — all gitignored.

## Additional resources

- For concrete passing-test examples (Project lifecycle API, Create
  Project UI round-trip, worker-scoped Project+Estimate fixture), see
  [examples.md](examples.md).
- For the full library of assertion patterns the suite uses, see
  [assertions.md](assertions.md).
