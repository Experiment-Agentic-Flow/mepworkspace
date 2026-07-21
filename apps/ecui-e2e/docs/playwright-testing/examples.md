# Playwright Testing — concrete examples

Real, currently-passing patterns from `apps/ecui-e2e`.

## Feature seed (bootstrap a canonical starting state)

`src/tests/libraries/create-new-cost-library.seed.spec.ts` — the worker
logs in once via `loggedInContext`, then navigates to `/libraries`.

```ts
import { test } from '../../fixtures/index';
import { CostLibrariesPage } from '../../pages/cost-libraries.page';

test.describe('Cost Library seed', () => {
  test('lands on the authenticated Cost Libraries page', async ({ page }) => {
    const librariesPage = new CostLibrariesPage(page);
    await librariesPage.goto();
    await librariesPage.expectListingPage();
  });
});
```

## Login smoke test (tests login itself — core fixtures)

`src/tests/login/login.spec.ts` uses `core/configuration/fixtures` and calls
`loginToSite()` per test because it validates the login flow, not a feature.

## UI test with API cleanup via fixture

`src/tests/libraries/create-new-cost-library.spec.ts`:

```ts
import { test, expect } from '../../fixtures/index';
import { CostLibrariesPage } from '../../pages/cost-libraries.page';

test.describe('Create New Cost Library', () => {
  let costLibraryId: string | null = null;

  test.afterEach(async ({ costLibrariesApi }) => {
    if (CostLibrariesPage.isValidCostLibraryId(costLibraryId)) {
      await costLibrariesApi.deleteCostLibrary(costLibraryId);
    }
  });

  test('Create New Cost Library and verify it appears in the list', async ({ page }) => {
    const librariesPage = new CostLibrariesPage(page);
    await librariesPage.goto();
    // ... UI steps — no loginToSite() call
  });
});
```

## Bearer token flow (matches hcui-e2e)

| When                               | What happens                                                                  |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| Worker start                       | `loggedInContext` runs `loginToSite()` once, writes `.auth/ProjectOwner.json` |
| Each test using `costLibrariesApi` | `extractBearerToken(AUTH_FILE)` reads token from disk                         |
| `afterEach` cleanup                | `await costLibrariesApi.deleteCostLibrary(id)` — no inline token parsing      |

## Where to look first

| New thing              | Look at                                                 |
| ---------------------- | ------------------------------------------------------- |
| Authenticated UI spec  | `create-new-cost-library.spec.ts` + `fixtures/index.ts` |
| Login-only spec        | `login.spec.ts` + `core/configuration/fixtures`         |
| New API client fixture | `costLibrariesApi` in `fixtures/index.ts`               |
| Token extraction       | `auth/token-helper.ts`                                  |
