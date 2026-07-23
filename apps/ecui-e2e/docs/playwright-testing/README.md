# Playwright Testing — ecui-e2e

End-to-end testing reference for `apps/ecui-e2e`. This document captures the
suite's existing conventions so newly-authored tests look like the ones
humans wrote, not generic Playwright boilerplate.

## When to use this guide

When adding or reviewing a `.spec.ts`, POM, fixture, or API client under
`apps/ecui-e2e`, or when answering how the ECUI E2E suite is wired.

## Quick reference

| Topic                    | Path                                                        |
| ------------------------ | ----------------------------------------------------------- |
| Playwright config        | `apps/ecui-e2e/playwright.config.ts`                        |
| Global setup             | `apps/ecui-e2e/global-setup.ts`                             |
| Global teardown          | `apps/ecui-e2e/global-teardown.ts`                          |
| Resolved env             | `apps/ecui-e2e/.auth/resolved-config.json` (gitignored)     |
| Env JSONs                | `apps/ecui-e2e/config/environments/{dev,stg,local}Env.json` |
| Active env switch        | `apps/ecui-e2e/config/app-execution-env.json`               |
| Auth worker fixture      | `loggedInContext` in `apps/ecui-e2e/src/fixtures/index.ts`  |
| Storage state file       | `apps/ecui-e2e/.auth/ProjectOwner.json` (gitignored)        |
| Fixtures (authenticated) | `apps/ecui-e2e/src/fixtures/index.ts`                       |
| Fixtures (core)          | `apps/ecui-e2e/src/core/configuration/fixtures.ts`          |
| Token helper             | `apps/ecui-e2e/src/auth/token-helper.ts`                    |
| Run id helper            | `apps/ecui-e2e/src/utils/run-id.ts`                         |
| Runtime cleanup ids      | `apps/ecui-e2e/src/utils/save-runtime-ids.ts`               |
| POMs                     | `apps/ecui-e2e/src/pages/*.page.ts`                         |
| API clients              | `apps/ecui-e2e/src/apis/<resource>/<resource>.ts`           |
| Spec files               | `apps/ecui-e2e/src/tests/<feature>/*.spec.ts`               |
| Seed files               | `apps/ecui-e2e/src/tests/<feature>/*.seed.spec.ts`          |
| Types                    | `apps/ecui-e2e/src/core/configuration/types.ts`             |
| Login helper             | `apps/ecui-e2e/src/auth/login-helper.ts`                    |
| Test plans               | `apps/ecui-e2e/specs/*.md`                                  |

## How to run

```bash
# From apps/ecui-e2e:
npx playwright test                                     # all ecui-e2e specs, dev env
npx playwright test --grep "<title fragment>"           # filter by test title
npx playwright test --headed                            # headed (auto-set off CI)
npx playwright test src/tests/libraries/create-new-cost-library.spec.ts --headed

# PowerShell: force a fresh Cognito login (token expired / pipeline run):
$env:PLAYWRIGHT_FORCE_REAUTH='1'; npx playwright test

# PowerShell: switch env to stg
$env:TARGET_ENV='stg'; npx playwright test

# bash equivalent
TARGET_ENV=stg npx playwright test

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
4. Read it via `envConfig.<keyName>` in tests, never via
   `process.env.<X>` and never via `ConfigurationHelper.environmentConfiguration`
   inside a test.

### 2. Auth (live Cognito UI login, once per worker)

Auth runs in two phases:

1. **Process-once: `global-setup.ts`**. Resolves credentials →
   `.auth/resolved-config.json`, then performs a headless Cognito login when
   the cached token is missing or near expiry → `.auth/ProjectOwner.json`.
2. **Worker-once: `loggedInContext`** in `src/fixtures/index.ts`. Drives
   Cognito once per worker, lands on `/libraries`, saves session to
   `AUTH_FILE`, and reuses the same `Page` for every authenticated spec.
3. **Process-once: `global-teardown.ts`**. Deletes cost libraries registered
   in `config/environments/.runtime-ids.json` when `afterEach` cleanup failed.

Authenticated UI specs import from `fixtures/index.ts` — they never call
`loginToSite()` themselves:

```ts
import { test, expect } from '../../fixtures/index';

test('my test', async ({ page, costLibrariesApi }) => {
  const librariesPage = new CostLibrariesPage(page);
  await librariesPage.goto();
  // cleanup via costLibrariesApi in afterEach
});
```

**Bearer token for API cleanup:** the `costLibrariesApi` fixture (and future
API fixtures) call `extractBearerToken(AUTH_FILE)` from
`src/auth/token-helper.ts` on each test setup — synchronous read from the
file written at login. Specs use the fixture in `afterEach`; they never
parse localStorage inline.

Login-only smoke tests (`login.spec.ts`) still import from
`core/configuration/fixtures` and call `loginToSite()` per test because they
exercise the login flow itself.

### 3. Fixtures

```
@playwright/test base
   └─ src/core/configuration/fixtures.ts   ← envConfig + getLogin (worker-scoped)
        └─ src/fixtures/index.ts           ← loggedInContext, costLibrariesApi
```

- **`core/configuration/fixtures`** — credential resolution only. Use for
  `login.spec.ts` and any test that exercises the login flow itself.
- **`fixtures/index`** — worker-scoped UI login + per-test API clients.
  Use for all authenticated feature specs (cost libraries, future scenarios).

### 4. POMs (BasePage-derived)

Every POM extends `BasePage` (`src/pages/base.page.ts`) and:

- Constructor takes `Page`; declares `readonly` Locator fields built once.
- `abstract goto()` — every POM implements its own navigation.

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
following the `cost-libraries.ts` template:

- Constructor: `(request: APIRequestContext, bearerToken: string, apiBaseUrl: string)`.
- Private `authHeaders` getter, private `assertOk(response, context)` helper.
- One method per endpoint.
- URL path segments are encoded via `encodeURIComponent()`.

Available API clients:

| Client          | Path                                        | Endpoints         |
| --------------- | ------------------------------------------- | ----------------- |
| `CostLibraries` | `src/apis/cost-libraries/cost-libraries.ts` | deleteCostLibrary |

### 6. Naming conventions

| File         | Pattern                                    | Example                                |
| ------------ | ------------------------------------------ | -------------------------------------- |
| Feature seed | `<feature>.seed.spec.ts`                   | `create-new-cost-library.seed.spec.ts` |
| UI test      | `<feature>.spec.ts`                        | `create-new-cost-library.spec.ts`      |
| POM          | `<page-kebab>.page.ts`                     | `home.page.ts`, `base.page.ts`         |
| API client   | `<resource>/<resource>.ts`                 | `cost-libraries/cost-libraries.ts`     |
| Type         | added to `src/core/configuration/types.ts` | `ILogin`, `IEnvironmentConfiguration`  |
| Test plan    | `specs/<feature>.md`                       | `specs/create-new-cost-library.md`     |

Seed files bootstrap a canonical "starting state" for a UI scenario
family — e.g. `create-new-cost-library.seed.spec.ts` lands the user on
`/libraries` authenticated and ready. Add a new seed only when the
scenario starts from a state no existing seed covers.

### 7. Assertion patterns

The big ones (full code samples in [assertions.md](assertions.md)):

- **Web-first by default**: `await expect(locator).toBeVisible()` —
  Playwright polls for `expect.timeout` (10 s, set in
  `playwright.config.ts`). Never `if (await locator.isVisible())`.
- **App shell readiness**: wait for `#content` after login before
  interacting with in-app controls.
- **Wait for spinners before interacting**: wait for
  `.spinner-container` to be hidden before clicking.
- **`waitForURL` with predicate**: when navigating to dynamic URLs,
  use a predicate and extract IDs via regex capture groups.
- **Capture resource IDs for cleanup**: store the id in a describe-scope
  `let`, delete in `afterEach` via the API client.
- **Never `page.waitForTimeout()`**. Use web-first assertions,
  spinner waits, `waitForResponse`, or `expect.poll`.

### 8. Cleanup patterns

Always clean up test data in `afterEach` regardless of test outcome:

```ts
test.afterEach(async ({ costLibrariesApi }) => {
  if (CostLibrariesPage.isValidCostLibraryId(costLibraryId)) {
    try {
      await costLibrariesApi.deleteCostLibrary(costLibraryId);
    } catch (e) {
      console.error(`[afterEach] Cleanup failed: ${e}`);
    }
  }
});
```

The `costLibrariesApi` fixture reads `extractBearerToken(AUTH_FILE)` on
each test setup — the token file is written once by `loggedInContext`.
Do not close the shared worker `page` in authenticated specs.

## Generating a new test (workflow)

```
- [ ] Read existing tests in src/tests/ to find the closest pattern
- [ ] Identify or create a seed file for the starting state
- [ ] Add types to src/core/configuration/types.ts if needed
- [ ] Add or extend an API client under src/apis/<resource>/
- [ ] Add or extend POMs under src/pages/ (extend BasePage)
- [ ] Write the spec under src/tests/<feature>/<feature>.spec.ts
- [ ] Wait for spinners before clicking interactive elements
- [ ] Use afterEach for cleanup via the API client (idempotent)
- [ ] Run: npx playwright test src/tests/<feature>/<file>.spec.ts --headed
- [ ] Verify on stg: $env:TARGET_ENV='stg'; npx playwright test ...
```

## Anti-patterns

- `import { test } from "@playwright/test"` in a spec — use
  `src/core/configuration/fixtures`. The base import bypasses `envConfig`
  and `getLogin`.
- `page.waitForTimeout(N)` — flaky and slow. Use web-first
  assertions, spinner waits, `waitForResponse`, or `expect.poll`.
- Reading `ConfigurationHelper.environmentConfiguration` inside a
  test — that bypasses the cached `resolved-config.json`. Always go
  through `envConfig`.
- Hard-coding bearer tokens, user IDs, or tenant strings in a spec.
- Clicking interactive elements without waiting for spinner to clear.
- Committing `.auth/`, `test-results/`, `dist/playwright-report/` — all
  gitignored.

## Project structure

```
apps/ecui-e2e/
├── .auth/                          # Gitignored — resolved credentials
├── .vscode/mcp.json                # MCP config for Playwright Agents
├── config/
│   ├── app-execution-env.json
│   └── environments/
│       ├── devEnv.json
│       ├── stgEnv.json
│       └── localEnv.json
├── docs/playwright-testing/
│   ├── README.md
│   ├── assertions.md
│   ├── examples.md
│   └── playwright-agents.md
├── scripts/
│   └── list-app-config-keys.ts
├── specs/
│   ├── create-new-cost-library.md
│   └── README.md
├── src/
│   ├── apis/cost-libraries/cost-libraries.ts
│   ├── auth/login-helper.ts
│   ├── core/configuration/
│   │   ├── configuration-helper.ts
│   │   ├── fixtures.ts
│   │   └── types.ts
│   ├── pages/
│   │   ├── base.page.ts
│   │   └── home.page.ts
│   └── tests/
│       ├── libraries/
│       │   ├── create-new-cost-library.spec.ts
│       │   └── create-new-cost-library.seed.spec.ts
│       └── login/
│           └── login.spec.ts
├── global-setup.ts
├── playwright.config.ts
├── project.json
└── tsconfig.json
```

## Environment configuration

| Environment   | BaseUrl                                  | Platform Services                            |
| ------------- | ---------------------------------------- | -------------------------------------------- |
| dev (default) | `https://dev-ecui.trimbleplatform.ninja` | `https://dev-services.trimbleplatform.ninja` |
| stg           | See `stgEnv.json`                        | —                                            |
| local         | `http://localhost:4200`                  | —                                            |

Switch environments by editing `config/app-execution-env.json` or using
`TARGET_ENV`:

```bash
$env:TARGET_ENV='stg'; npx playwright test
```

## Additional resources

- For concrete passing-test examples, see [examples.md](examples.md).
- For the full library of assertion patterns, see [assertions.md](assertions.md).
- For the Playwright Agents workflow, see [playwright-agents.md](playwright-agents.md).
