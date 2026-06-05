# ECUI — Create Estimate Test Plan

## Application overview

ECUI's Estimates page (`/estimates`) lists all estimates available to the
authenticated account. Users can:

- Create a new estimate via the **Create Estimate** button.
- Provide a name, size, and unit during creation.
- View the newly created estimate's spreadsheet page and verify its details
  from the **Estimate Info** side panel.
- Navigate back to the estimates grid and verify the estimate name, Owner, and
  Last Modified columns.

---

## Implementation reference

| Artifact | Path |
|---|---|
| Spec (this file) | `apps/ecui-e2e/specs/estimates/create-estimate.md` |
| Test | `apps/ecui-e2e/src/tests/estimates/create-estimate.spec.ts` |
| Seed | `apps/ecui-e2e/src/tests/estimates/create-estimate.seed.spec.ts` |
| API client | `apps/ecui-e2e/src/apis/estimates/estimates.ts` |
| Cleanup helper | `apps/ecui-e2e/src/tests/estimates/estimates-cleanup.helper.ts` |
| Cleanup spec | `apps/ecui-e2e/src/tests/estimates/cleanup-estimates.spec.ts` |

---

## Test scenarios

### 1. Create Estimate and verify details on spreadsheet page and estimates grid

#### Pre-conditions

- The `ProjectOwner` user account is valid and can create estimates.
- Login is performed at the start of the test via `loginToSite`.
- **Leftover cleanup**: before navigating to `/estimates`, the test calls
  `deleteLeftoverEstimates()` via the API to remove any `Estimate <timestamp>`
  estimates left behind by previous failed runs. This prevents stale rows from
  polluting the grid assertions.
- `ownerName` is captured from the JWT stored in `localStorage.mepauthenticate`
  immediately after login (decoded in Node via `extractDisplayNameFromPage`).
- `apiToken` is cached after login for use in API teardown.
- `estimateName` is generated as `` `Estimate ${Date.now()}` `` — a unique
  13-digit timestamp string.
- `createdAt` is recorded immediately before clicking **Create**.

#### Steps

| # | Action | Locator / detail |
|---|---|---|
| 0 | Log in as `ProjectOwner` | `loginToSite` helper → `automationLogin` flow |
| 1 | Navigate to `/estimates` and wait for the grid | `#content` visible |
| 2 | Click **Create Estimate** | `getByRole("button", { name: "Create Estimate" })` |
| 3 | Enter estimate name | `getByRole("textbox", { name: /name/i })` → `estimateName` |
| 4 | Enter size `1000` | `getByRole("spinbutton" \| "textbox", { name: /size/i })` |
| 5 | Select unit **ton** | Click `input[placeholder="Choose"]` to open the custom DevExtreme SelectBox, then click `getByRole("listitem", { name: "ton", exact: true })` |
| 6 | Click **Create** | `getByRole("button", { name: "Create", exact: true })` — `createdAt = new Date()` is recorded here |

#### Expected outcome after step 6

- The app navigates to a URL matching `/estimates/<uuid>` where `<uuid>` is a
  valid RFC-4122 UUID.
- `estimateId` is extracted from the URL pathname via regex for use in teardown.
- A hard assertion verifies that `estimateId` is truthy before proceeding.

#### Steps — spreadsheet page assertions

| # | Action | Assertion detail |
|---|---|---|
| 7 | Wait for page to load | `.spinner-container` hidden (non-fatal timeout — spinner may not appear) |
| 8 | Open Estimate Info side panel | `page.locator('#ptb-estimateInfoButton').click()` — the `icon-button` component renders its clickable div with `id="ptb-<inputId>Button"` |
| — | Wait for panel content | `#panel-content` visible |
| 9 | Assert estimate name | `getByRole("heading", { level: 1, name: estimateName })` is visible — name renders as `<h1>` inside the panel |
| 10 | Assert size | `getByRole("textbox", { name: "Job Size" })` has value matching `/^1[,.]000$/` — `1000` is locale-formatted to `1,000` or `1.000` |
| 11 | Assert unit | `getByText("Job Unit", { exact: true }).locator("../..").locator("input").first()` has value `"ton"` — the Job Unit autocomplete renders as an unlabeled input adjacent to a "Job Unit" label |

#### Steps — estimates grid assertions

| # | Action | Assertion detail |
|---|---|---|
| 12 | Navigate back to `/estimates` | Wait for `#content` visible |
| 13 | Locate the estimate row | `getByText(estimateName, { exact: true })` — the grid uses generic `div` elements per row, not ARIA `role="row"` |
| 14 | Assert name | The located cell is visible |
| 15 | Assert owner | `estimateRow.getByText(new RegExp(ownerPartial, "i"))` where `ownerPartial` is the portion of `ownerName` before `@` (or the full name for non-email display names) |
| 16 | Assert Last Modified | `estimateRow.getByText(new RegExp("Jun.*2026"))` — matches the short month and year of `createdAt` in `en-US` locale |

#### Teardown (`afterEach` — always runs)

The `afterEach` hook runs unconditionally regardless of test outcome:

1. Reads `apiToken` cached during the test; falls back to `extractTokenFromPage(page)` if the test failed before the token was set.
2. If `estimateId` is a valid 36-character UUID, calls:
   ```
   DELETE {platformServicesApiBaseUrl}/estimatedata/estimate/<estimateId>
   Authorization: Bearer <apiToken>
   X-Application: EstimationConstruct
   ```
3. If the delete fails, the error is logged and surfaced as a soft assertion (`expect.soft(false, msg).toBe(true)`) so the test result is not masked.
4. The browser page is closed **only on pass or skip** — on failure it is left open so Playwright can capture a final screenshot and trace.

#### Orphan cleanup (standalone)

A separate spec `cleanup-estimates.spec.ts` can be run manually at any time to
bulk-delete all `Estimate \d{13}` estimates visible to the `ProjectOwner`
account:

```bash
npx playwright test src/tests/estimates/cleanup-estimates.spec.ts \
  --project="Estimates-ProjectOwner"
```

#### Expected outcomes (summary)

| Checkpoint | Expected value |
|---|---|
| URL after creation | `/estimates/<valid-uuid>` |
| Estimate Info — Name | `Estimate <timestamp>` (exact `<h1>` heading) |
| Estimate Info — Size | `1,000` (locale-formatted, `Job Size` textbox) |
| Estimate Info — Unit | `ton` (Job Unit input value) |
| Grid — Name cell | `Estimate <timestamp>` (exact text match) |
| Grid — Owner cell | Partial match on `ownerName` (case-insensitive) |
| Grid — Last Modified cell | Matches short month + year of creation time |
| API teardown | `DELETE /estimatedata/estimate/<id>` returns 2xx |

#### Implementation notes

- **Units field**: rendered as a custom DevExtreme SelectBox — `<select>` does
  not exist. Interaction: click the `input[placeholder="Choose"]` to open the
  popup, then click the `listitem` with the exact text `ton`.
- **Estimates grid**: rows are generic `div` elements with no ARIA `role="row"`.
  Row scoping is achieved by finding the name cell and navigating to its parent
  (`locator("..")`).
- **Job Size formatting**: `1000` is stored and displayed as `1,000` (or `1.000`
  depending on locale). The assertion uses the regex `/^1[,.]000$/`.
- **Delete endpoint**: uses `DELETE /estimatedata/estimate/{id}` (singular
  `/estimate/`) — the plural `/estimates/{id}` returns 404.
- **List endpoint**: uses `GET /estimatedata/estimate/list` to enumerate all
  estimates for the authenticated user.
