# Playwright Testing Guide — admin-assist-portal-e2e

## Architecture

This e2e suite follows the same architecture as `hcui-e2e`:

| Layer         | Path                                 | Purpose                                       |
| ------------- | ------------------------------------ | --------------------------------------------- |
| Config        | `config/`                            | Environment JSON + Azure App Config selector  |
| Auth          | `src/Auth/`                          | Cognito login helper, token reader, constants |
| Core Fixtures | `src/Core/Configuration/fixtures.ts` | `envConfig` and `getLogin` worker fixtures    |
| App Fixtures  | `src/Fixtures/index.ts`              | `homePage`, `loggedInContext`, `loggedInPage` |
| POMs          | `src/Pages/`                         | Page Object Models                            |
| Tests         | `src/Tests/`                         | Spec files                                    |
| Utils         | `src/Utils/`                         | Shared helpers (e.g. `generateRunId()`)       |

## Running Tests

```bash
# Run all tests (from workspace root)
npx nx run admin-assist-portal-e2e:e2e

# Run all tests (from this directory)
npx playwright test

# Run headed
npx playwright test --headed

# Run with UI mode
npx playwright test --ui

# Run a specific file
npx playwright test src/Tests/Login/Login.spec.ts

# View HTML report
npx playwright show-report
```

## Environment Selection

Change `executionEnvironment` in `config/app-execution-env.json` to switch between environments:

- `DevEnv.json` — dev environment (default)
- `StgEnv.json` — staging environment
- `LocalEnv.json` — local development (localhost:4200)

## Credential Resolution

Credentials are resolved at runtime from Azure App Configuration. Set the following environment variables:

- `AppConfigConnStr` (or `DEV_AppConfigConnStr`) — App Config connection string
- `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_TENANT_ID` — AAD service principal

For local runs without Azure access, set `UserName` and `Password` directly in the environment JSON.

## Adding New Tests

1. Create a spec file under `src/Tests/<Feature>/` following the `<Feature>.spec.ts` naming convention.
2. If the test needs pre-existing data, add a `<Feature>.seed.spec.ts` that runs first.
3. Import the `test` and `expect` from `src/Fixtures/index.ts` to access app-level fixtures.
4. Add a corresponding spec description to `specs/`.
