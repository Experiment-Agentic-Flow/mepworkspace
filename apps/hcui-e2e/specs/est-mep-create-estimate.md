# EstMep - Create Estimate (UI) Test Plan

## Application overview

HCUI's All Estimates page (`/all-estimates`) lists every estimate the
authenticated account can access. Users can create a new estimate from
a modal dialog opened via the **Create Estimate** button in the grid toolbar.

The Create Estimate modal exposes the following fields:

| Field             | Required | Notes                                                                       |
| ----------------- | -------- | --------------------------------------------------------------------------- |
| Name              | Yes      | Free text. Unique per run — `Date.now()` suffix prevents collisions.        |
| Estimate ID       | No       | User-defined identifier string.                                             |
| Measurement Units | Yes      | Radio buttons: `Imperial (feet, inches)` or `Metric (centimeters, meters)`. |
| Submit By Date    | No       | `MM/DD/YYYY` via `dx-date-box`.                                             |
| Industry          | No       | ng-select dropdown. Defaults to first available option.                     |
| Labor Units       | No       | ng-select dropdown. Defaults to first available option.                     |
| Status            | No       | ng-select dropdown. Defaults to `Draft`.                                    |
| Project           | No       | ng-select — leave blank to auto-create a Connect project via orchestrator.  |

When no project is selected the orchestrator provisions a new Trimble Connect
project in the background. The grid row will temporarily show
**"Not Invited to Project"** while that provisioning is in flight.

The grid surface shows: **Name**, **Project**, **Status**, **Created By**,
**Created On**, **Submit By Date**, **Last Opened By Me**. The Estimate ID
and Measurement Units fields are not visible as grid columns.

## Test scenarios

### 1. Create Estimate via UI — verify grid row and edit modal round-trip

**Spec file:** `src/tests/est-mep/create-estimate.spec.ts`  
**Seed:** `src/tests/est-mep/create-estimate.seed.spec.ts`

**Pre-conditions**

- The authenticated `ProjectOwner` storageState is provisioned by
  `global-setup.ts` (runs once in the main process before any worker starts,
  writes `.auth/ProjectOwner.json`).
- The Projects and Estimates API clients (`projectsApi`, `estimatesApi`
  fixtures) are available and the prod-guard allows the active environment
  (dev or stg).

**Steps**

1. Navigate to `/all-estimates`. Wait for the breadcrumb and **Create Estimate**
   button to be visible (`waitForGrid()`). `networkidle` is not used — the app
   holds open SignalR and telemetry connections that may never settle.
2. Click the **Create Estimate** button to open the Create Estimate modal.
   Assert the modal title reads **Create Estimate**, then assert the Name input
   is visible (`expectVisible()`). The Name input being visible is the readiness
   signal that Angular has rendered the form and all dropdowns are mounted;
   `networkidle` is not used for the same reason as step 1.
3. Fill the form via `EstimateModalPage.fillForm()`:
   - **Name**: `Playwright E2E test ${Date.now()}` (unique per invocation).
   - **Estimate ID**: `Playwright Estimate Id`.
   - **Measurement Units**: `Imperial (feet, inches)`.
   - **Submit By Date**: today + 1 year in `MM/DD/YYYY`.
   - **Industry**, **Labor Units**, **Status** — omitted; modal defaults are
     kept (no `selectNgOption` call is issued for these fields).
   - **Project** — omitted; `fillForm` clicks the **Create New Project**
     footer button so the orchestrator provisions the Connect project
     together with the estimate.

   After `fillForm()`, snapshot the full form state — including modal defaults
   for Industry, Labor Units, and Status — via `getFormValues()`. This snapshot
   is used for the round-trip assertion in step 10 and must be captured before
   the modal closes.

4. Assert the **Create** button is enabled, then register a `waitForResponse`
   listener for the `POST estimatedata/estimate` create endpoint before clicking
   **Create**. After clicking, await the response, then wait for the modal to
   disappear (`state: 'hidden'`, up to 60 s). Using `waitForResponse` rather
   than `networkidle` gives a precise, non-flaky signal that the create POST
   completed.
5. Navigate back to `/all-estimates` and wait for the grid (`waitForGrid()`).
6. Poll up to 2 minutes (5 s intervals) until **"Not Invited to Project"**
   is no longer visible — this confirms the background Connect project
   provisioning has completed. Each retry uses `page.reload()` + a
   `waitForResponse` on `GET estimateinfo/allEstimates` rather than
   `AllEstimatesPage.goto()` + `waitForGrid()`, avoiding the full
   navigation + 2×60 s grid-wait overhead on every attempt and allowing far
   more retries within the budget.
7. Register a `waitForResponse` listener for `GET estimateinfo/allEstimates`,
   navigate to `/all-estimates` via `goto()` to trigger a fresh API call, and
   await the response. Parse the response body to extract the `id` and
   `projectId` of the most recently created estimate whose name matches step 3.
   Attach the raw JSON to the test report for debugging. Hard-fail if the
   estimate is not found: the test cannot clean up what it cannot identify.
8. Locate the grid row for the new estimate using `getByRole('row').filter()`
   scoped to a `[data-test-field="name"]` cell with the exact estimate name.
   Assert the row is visible.
9. Assert every expected grid column value. Assertions are scoped to individual
   cells by `aria-colindex` (column order: Name=1, Project=2, Status=3,
   Created By=4, Created On=5, Submit By Date=6, Last Opened By Me=7) so that
   a matching value in the wrong column cannot silently satisfy the assertion:
   - **Name** (row-level `toContainText`) — redundant safety net; the row
     filter already verified this with exact text.
   - **Project** — exactly **2** `gridcell` elements in the row contain the
     estimate name (Name cell + Project cell).
   - **Status** — `toHaveText('Draft')` (exact) on col 3 to guard against
     substring matches such as "Drafted" or "Draft (Pending)".
   - **Created By** — col 4 contains the logged-in user's display name
     (read from `mepauthenticate` localStorage at runtime, not hard-coded).
   - **Created On** — col 5 contains today's date (`MM/DD/YYYY`), asserted
     independently of **Last Opened By Me** so a wrong date in either column
     is caught rather than masked.
   - **Submit By Date** — col 6 contains today + 1 year (`MM/DD/YYYY`).
   - **Last Opened By Me** — col 7 contains today's date.
10. Open the **Edit Estimate** modal for the new estimate via
    `openEditModalFor()`. Assert the title reads **Edit Estimate**. Read back
    all field values via `getFormValues()` and assert each one matches the
    snapshot captured in step 3 — or, for **Project**, matches the estimate
    name directly (the auto-created Connect project is named after the
    estimate; the create-modal snapshot captured the pre-creation dropdown
    state, not the final project name). Dismiss the modal with **Cancel**.

**Expected outcomes**

- Grid row is visible and every column contains the correct value (step 9).
- Edit modal shows every field exactly as entered or defaulted during creation
  (step 10):
  - **Name** = estimate name from step 3.
  - **Estimate ID** = `Playwright Estimate Id`.
  - **Measurement Units** = `Imperial (feet, inches)`.
  - **Submit By Date** = today + 1 year.
  - **Industry**, **Labor Units**, **Status** = whatever the modal defaults
    were at create time (round-tripped from the step 3 snapshot).
  - **Project** = estimate name (auto-created Connect project).

**Cleanup (afterEach)**

- DELETE the estimate via `estimatesApi.deleteEstimate(estimateId)`.
- DELETE the auto-created project via `projectsApi.deleteProject(projectId)`.
- Order matters: the project delete will fail if the estimate is still linked.
- Always runs, even if the test failed mid-way.
- IDs are cleared to `undefined` before each async delete call so a test
  retry never double-deletes.
