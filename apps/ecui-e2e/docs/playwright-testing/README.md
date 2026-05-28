# Playwright Testing — ecui-e2e

End-to-end testing reference for `apps/ecui-e2e`. This document captures the
suite's existing conventions so newly-authored tests look like the ones
humans wrote, not generic Playwright boilerplate.

## When to use this guide

When adding or reviewing a `.spec.ts`, POM, fixture, or API client under
`apps/ecui-e2e`, or when answering how the ECUI E2E suite is wired.

## Quick reference

| Topic | Path |
|-------|------|
| Playwright config | `apps/ecui-e2e/playwright.config.ts` |
| Global setup | `apps/ecui-e2e/global-setup.ts` |
| Auth worker fixture | `loggedInContext` in `apps/ecui-e2e/src/fixtures/index.ts` |
| Storage state file | `apps/ecui-e2e/.auth/ProjectOwner.json` (gitignored) |
| Resolved env | `apps/ecui-e2e/.auth/resolved-config.json` (gitignored) |
| Env JSONs | `apps/ecui-e2e/config/environments/{dev,stg,local}Env.json` |
| Active env switch | `apps/ecui-e2e/config/app-execution-env.json` |
| Fixtures (extended) | `apps/ecui-e2e/src/fixtures/index.ts` |
| Fixtures (core) | `apps/ecui-e2e/src/core/configuration/fixtures.ts` |
| POMs | `apps/ecui-e2e/src/pages/*.page.ts` |
| API clients | `apps/ecui-e2e/src/apis/<resource>/<resource>.ts` |
| Layers client | `apps/ecui-e2e/src/layers/layers.ts` |
| Spec files | `apps/ecui-e2e/src/tests/<feature>/*.spec.ts` |
| Seed files | `apps/ecui-e2e/src/tests/<feature>/*.seed.spec.ts` |
| Types | `apps/ecui-e2e/src/core/configuration/types.ts` |
| Auth helpers | `apps/ecui-e2e/src/auth/token-helper.ts` |
| Login helper | `apps/ecui-e2e/src/auth/login-helper.ts` |
| Test plans | `apps/ecui-e2e/specs/*.md` |

## How to run

```bash
# From apps/ecui-e2e:
npx playwright test                                     # all ecui-e2e specs, dev env
npx playwright test --project=chromium                  # chromium project (excludes estimates/)
npx playwright test --project=Estimates-ProjectOwner    # only estimate specs
npx playwright test --grep "<title fragment>"           # filter by test title
npx playwright test --headed                            # headed (auto-set off CI)
npx playwright test src/tests/libraries/create-new-cost-library.spec.ts --headed  # single file

# PowerShell: switch env to stg
$env:TARGET_ENV='stg'; npx playwright test

# bash equivalent
TARGET_ENV=stg npx playwright test

# Force a fresh Cognito login (token expired / pipeline run):
$env:PLAYWRIGHT_FORCE_REAUTH='1'; npx playwright test

# View the last HTML report:
npx playwright show-report ../../dist/playwright-report/ecui-e2e
```

## Architecture pillars

### 1. Configuration (Azure App Config + Key Vault)

`global-setup.ts` runs once per `npx playwright test` invocation. It reads
`config/app-execution-env.json` to pick an env (or `TARGET_ENV` if set),
loads the matching `<env>Env.json`, then calls
`ConfigurationHelper.resolveCredentials()` to fill in user names / passwords
and any `*ApiBaseUrl` keys from Azure App Config. The fully-resolved
config is written to `.auth/resolved-config.json` with mode `0o600`
(owner read/write only). Worker fixtures read it via the `envConfig` worker
fixture in `src/core/configuration/fixtures.ts` — **never re-resolve
credentials inside a test**.

When adding a new API base URL:
1. Add the literal key to both `devEnv.json` and `stgEnv.json`.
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

The `loggedInContext` design preserves **in-memory NgRx state** across
tests. A simple `storageState` replay does NOT work because cookies +
localStorage come back on context reload but the IN-MEMORY NgRx slices
populated by login-time effects do not — the takeoff route resolver
silently cancels navigation. See the `loggedInContext` fixture's JSDoc
for the full rationale.

`loggedInContext` also writes the resulting storageState to
`AUTH_FILE` (`.auth/ProjectOwner.json`) as a side effect, so the
per-test API client fixtures (`projectsApi`, `estimatesApi`) can read
the bearer token from disk via `extractBearerToken(AUTH_FILE)` (see
`src/auth/token-helper.ts`). `AUTH_FILE` is gitignored. Never commit
it. Never log its contents.

**Lightweight tests** (e.g. cost library tests) that don't need the
full WBS bootstrap can bypass `loggedInContext` by importing from the
core fixtures directly and calling `loginToSite()` manually:

```ts
import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";

test("my test", async ({ page, getLogin, envConfig }) => {
  const login = getLogin("ProjectOwner");
  await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
  // ...
});
```

### 3. Fixtures (composition of two layers)

```
@playwright/test base
   └─ src/core/configuration/fixtures.ts   ← envConfig + getLogin (worker-scoped)
        └─ src/fixtures/index.ts           ← homePage, projectsApi, estimatesApi,
                                              sharedTakeoffEstimate (worker-scoped)
```

Tests importing from `src/fixtures/index.ts` get the full stack
(login + WBS bootstrap + shared estimate). Tests importing from
`src/core/configuration/fixtures.ts` get only credential resolution
(suitable for non-takeoff flows like cost libraries or login tests).

Per-test API client fixtures (`projectsApi`, `estimatesApi`) re-extract the
bearer token from disk on each setup; worker-scoped resource fixtures
(`sharedTakeoffEstimate`) build a separate `apiRequest.newContext()` that
outlives any single test and is disposed in teardown.

When adding a destructive API fixture, gate it through the
`assertNonProdHost(apiBaseUrl, fixtureName)` helper in `src/fixtures/index.ts`
so a misconfigured environment can never POST/DELETE against prod.

### 4. POMs (BasePage-derived)

Every POM extends `BasePage` (`src/pages/base.page.ts`) and:

- Constructor takes `Page`; declares `readonly` Locator fields built once.
- `abstract goto()` — every POM implements its own navigation.
- Provides `waitForAppReady()` or similar — a single readiness
  proxy for the page's "ready for input" state.

#### Locator priority (strict)

1. **Static IDs / `data-testid`** — `page.getByTestId('id')` or
   `page.locator('[data-testid="id"]')` or `page.locator('#id')`.
2. **User-facing semantics** — `page.getByRole()`, `page.getByLabel()`,
   `page.getByPlaceholder()`, `page.getByText()`.
3. **Stable semantic CSS** — `page.locator('.well-known-class')` only
   when 1 and 2 are not available.

Forbidden: deep CSS selectors (`div > span > .x`), XPath, positional
indexing.

### 5. API clients (Playwright `APIRequestContext`, no axios)

Every resource gets a class under `src/apis/<resource>/<resource>.ts`
following the `projects.ts` template:

- Constructor: `(request: APIRequestContext, bearerToken: string, apiBaseUrl: string)`.
- Private `authHeaders` getter, private `assertOk(response, context)` helper.
- One method per endpoint, returns the typed payload (`IProject`, `IEstimate`).
- 401 errors include a hint about deleting `.auth/ProjectOwner.json`
  and re-running with `PLAYWRIGHT_FORCE_REAUTH=1`.
- URL path segments are encoded via `encodeURIComponent()`.

Available API clients:

| Client | Path | Endpoints |
|--------|------|-----------|
| `Projects` | `src/apis/projects/projects.ts` | createProject, getProject, deleteProject |
| `Estimates` | `src/apis/estimates/estimates.ts` | createEstimate, deleteAllEstimatesForProject, deleteLineItem |
| `CostLibraries` | `src/apis/cost-libraries/cost-libraries.ts` | deleteCostLibrary |
| `Layers` | `src/layers/layers.ts` | createLayersTree, getLayersTree |

### 6. Naming conventions

| File | Pattern | Example |
|------|---------|---------|
| Feature seed | `<feature>.seed.spec.ts` | `create-new-cost-library.seed.spec.ts` |
| UI test | `<feature>.spec.ts` | `create-new-cost-library.spec.ts` |
| POM | `<page-kebab>.page.ts` | `home.page.ts`, `base.page.ts` |
| API client | `<resource>/<resource>.ts` | `cost-libraries/cost-libraries.ts` |
| Type | added to `src/core/configuration/types.ts` | `ILogin`, `IEnvironmentConfiguration` |
| Test plan | `specs/<FeatureName>.md` | `specs/CreateNewCostLibrary.md` |

Seed files bootstrap a canonical "starting state" for a UI scenario
family — e.g. `create-new-cost-library.seed.spec.ts` lands the user on
`/libraries` authenticated and ready. Add a new seed only when the
scenario starts from a state no existing seed covers.

### 7. Assertion patterns

- **Web-first by default**: `await expect(locator).toBeVisible()` —
  Playwright polls for `expect.timeout` (10 s, set in
  `playwright.config.ts`). Never `if (await locator.isVisible())`.
- **Wait for spinners before interacting**: the app shows a
  `twineworkspace-spinner` overlay during data loads. Wait for it
  to clear before clicking:
  ```ts
  await page.locator(".spinner-container").waitFor({ state: "hidden", timeout: 30_000 });
  ```
- **`waitForURL` with predicate**: when navigating to dynamic URLs,
  use a predicate rather than a static pattern:
  ```ts
  await page.waitForURL((url) => {
    const path = url.pathname;
    return path.includes("/libraries/costs/") && !path.endsWith("/create");
  });
  ```
- **Extract IDs from URLs via regex**: prefer precise capture groups
  over fragile segment splitting:
  ```ts
  const idMatch = new URL(page.url()).pathname.match(/\/libraries\/costs\/([a-f0-9-]+)/);
  costLibraryId = idMatch?.[1] ?? null;
  ```
- **`waitForResponse` BEFORE the click**: register the listener, *then*
  click — never the other way around (race-prevention pattern):
  ```ts
  const created = page.waitForResponse(/* … */);
  await myButton.click();
  const body = await (await created).json();
  ```
- **Capture POST response IDs for cleanup**: store the resource id in a
  `let createdId` outside the test fn, delete it in `afterEach`
  via the API client so cleanup runs even on test failure.
- **Never `page.waitForTimeout()`**. Use web-first assertions,
  `waitForResponse`, spinner waits, or `expect.poll`.

### 8. Cleanup patterns

Always clean up test data in `afterEach` regardless of test outcome:

```ts
test.afterEach(async ({ page, request, envConfig }) => {
  if (costLibraryId) {
    try {
      const storageState = await page.context().storageState();
      // extract token from localStorage...
      const api = new CostLibraries(request, token, apiBaseUrl);
      await api.deleteCostLibrary(costLibraryId);
    } catch (e) {
      console.warn(`[afterEach] Cleanup failed: ${e}`);
    }
  }
});
```

For tests using the core fixtures directly (no `loggedInContext`),
extract the bearer token from the live page's localStorage:

```ts
const storageState = await page.context().storageState();
for (const origin of storageState.origins ?? []) {
  const entry = origin.localStorage.find((item) => item.name === "mepauthenticate");
  if (entry?.value) {
    const parsed = JSON.parse(entry.value);
    token = parsed?.token?.accessToken ?? "";
  }
}
```

## Generating a new test (workflow)

Copy this checklist and tick off as you go:

```
- [ ] Read existing tests in src/tests/ to find the closest pattern
- [ ] Identify or create a seed file for the starting state
- [ ] Add types to src/core/configuration/types.ts if needed
- [ ] Add or extend an API client under src/apis/<resource>/
- [ ] Add or extend POMs under src/pages/ (extend BasePage)
- [ ] Add or extend a fixture in src/fixtures/index.ts if needed
- [ ] Write the spec under src/tests/<feature>/<feature>.spec.ts
- [ ] Wait for spinners before clicking interactive elements
- [ ] Add waitForResponse listeners BEFORE the action they observe
- [ ] Use afterEach for cleanup via the API client (idempotent)
- [ ] Run: npx playwright test src/tests/<feature>/<file>.spec.ts --headed
- [ ] Verify on stg: $env:TARGET_ENV='stg'; npx playwright test ...
```

Skeleton for a new spec (lightweight — no WBS bootstrap):

```ts
import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";
import { MyResourceApi } from "../../apis/my-resource/my-resource";

test.setTimeout(90_000);

test.describe("My Feature", () => {
  let resourceId: string | null = null;

  test.beforeEach(() => {
    resourceId = null;
  });

  test.afterEach(async ({ page, request, envConfig }) => {
    if (resourceId) {
      try {
        const storageState = await page.context().storageState();
        let token = "";
        for (const origin of storageState.origins ?? []) {
          const entry = origin.localStorage.find((item) => item.name === "mepauthenticate");
          if (entry?.value) {
            const parsed = JSON.parse(entry.value);
            token = parsed?.token?.accessToken ?? "";
            if (token) break;
          }
        }
        if (token) {
          const api = new MyResourceApi(request, token, envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl);
          await api.deleteResource(resourceId);
        }
      } catch (e) {
        console.warn(`[afterEach] Cleanup failed: ${e}`);
      }
    }
    if (testInfo.status === "passed" || testInfo.status === "skipped") {
      await page.close();
    }
  });

  test("should create resource and verify it appears", async ({ page, getLogin, envConfig }) => {
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await page.locator("#content").waitFor({ state: "visible", timeout: 30_000 });

    // Navigate, interact, assert...
  });
});
```

## Anti-patterns

- `import { test } from "@playwright/test"` in a spec — use
  `src/core/configuration/fixtures` or `src/fixtures/index.ts`. The base
  import bypasses every custom fixture.
- `page.waitForTimeout(N)` — flaky and slow. Use web-first
  assertions, spinner waits, `waitForResponse`, or `expect.poll`.
- Reading `ConfigurationHelper.environmentConfiguration` inside a
  test — that bypasses the cached `resolved-config.json`. Always go
  through `envConfig`.
- Hard-coding bearer tokens, user IDs, or tenant strings in a spec —
  read from `extractBearerToken(AUTH_FILE)` /
  `readUserApplicationSettings(AUTH_FILE)` or from live page context.
- Creating an `APIRequestContext` inline inside a test — use a
  fixture so the prod-host guard runs and the context is disposed.
- Targeting prod hostnames from a destructive fixture — the
  `assertNonProdHost` helper exists to prevent this.
- Clicking interactive elements without waiting for spinner to clear —
  the `twineworkspace-spinner` overlay intercepts pointer events.
- Committing `.auth/`, `test-results/`, `dist/playwright-report/`,
  or any storageState JSON — all gitignored.

## Project structure

```
apps/ecui-e2e/
├── .auth/                          # Gitignored — resolved credentials + storageState
├── .vscode/mcp.json                # MCP config for Playwright Agents
├── config/
│   ├── app-execution-env.json      # Selects active environment
│   └── environments/
│       ├── devEnv.json             # Dev (default)
│       ├── stgEnv.json             # Staging
│       └── localEnv.json           # Local dev server
├── docs/
│   └── playwright-testing/
│       └── README.md               # This file
├── scripts/
│   └── list-app-config-keys.ts     # Diagnostic: probe Azure App Config keys
├── specs/
│   └── CreateNewCostLibrary.md     # Test plan documents
├── src/
│   ├── apis/
│   │   ├── cost-libraries/cost-libraries.ts
│   │   ├── estimates/estimates.ts
│   │   └── projects/projects.ts
│   ├── auth/
│   │   ├── constants.ts            # AUTH_FILE path
│   │   ├── login-helper.ts         # loginToSite() — Cognito form driver
│   │   └── token-helper.ts         # extractBearerToken, readTokenExpiry, etc.
│   ├── core/configuration/
│   │   ├── configuration-helper.ts # Azure resolution logic
│   │   ├── fixtures.ts             # Core fixtures: envConfig + getLogin
│   │   └── types.ts                # ILogin, IEnvironmentConfiguration, etc.
│   ├── fixtures/
│   │   └── index.ts                # Extended fixtures: login, POMs, API clients
│   ├── layers/
│   │   └── layers.ts               # Trimble Connect Organisation API client
│   ├── pages/
│   │   ├── base.page.ts            # Abstract BasePage
│   │   └── home.page.ts            # HomePage POM
│   └── tests/
│       ├── libraries/
│       │   ├── create-new-cost-library.spec.ts
│       │   └── create-new-cost-library.seed.spec.ts
│       └── login/
│           └── login.spec.ts
├── global-setup.ts                 # Phase 2: credential resolution entry point
├── playwright.config.ts            # Playwright configuration
├── project.json                    # Nx project config
└── tsconfig.json                   # TypeScript config
```

## Environment configuration

| Environment | BaseUrl | Projects API | Platform Services | Layers API |
|-------------|---------|--------------|-------------------|------------|
| dev (default) | `https://dev-ecui.trimbleplatform.ninja` | `https://app.stage.connect.trimble.com` | `https://dev-services.trimbleplatform.ninja` | `https://org-api.us-east-1.stage.connect.trimble.com` |
| stg | See `stgEnv.json` | — | — | — |
| local | `http://localhost:4200` | — | — | — |

Switch environments by editing `config/app-execution-env.json` or using
`TARGET_ENV`:

```bash
$env:TARGET_ENV='stg'; npx playwright test
```
