# EstMep - Create Estimate (UI) Test Plan

## Application overview

HCUI's All Estimates page (`/all-estimates`) lists every estimate the
authenticated account can access. Users can create a new estimate from
a modal dialog opened via the **Create Estimate** button in the grid toolbar.

The Create Estimate modal exposes the following fields:

| Field               | Required | Notes                                                                    |
|---------------------|----------|--------------------------------------------------------------------------|
| Name                | Yes      | Free text. Unique per run — `Date.now()` suffix prevents collisions.     |
| Estimate ID         | No       | User-defined identifier string.                                          |
| Measurement Units   | Yes      | Radio buttons: `Imperial (feet, inches)` or `Metric (centimeters, meters)`. |
| Submit By Date      | No       | `MM/DD/YYYY` via `dx-date-box`.                                          |
| Industry            | No       | ng-select dropdown. Defaults to first available option.                  |
| Labor Units         | No       | ng-select dropdown. Defaults to first available option.                  |
| Status              | No       | ng-select dropdown. Defaults to `Draft`.                                 |
| Project             | No       | ng-select — leave blank to auto-create a Connect project via orchestrator.|

When no project is selected the orchestrator provisions a new Trimble Connect
project in the background. The grid row will temporarily show
**"Not Invited to Project"** while that provisioning is in flight.

The grid surface shows: **Name**, **Project**, **Status**, **Created By**,
**Created On**, **Submit By Date**, **Last Opened By Me**. The Estimate ID
and Measurement Units fields are not visible as grid columns.

## Test scenarios

### 1. Create Estimate via UI and verify grid row

**Spec file:** `src/Tests/EstMep/CreateEstimate.spec.ts`  
**Seed:** `src/Tests/EstMep/CreateEstimate.seed.spec.ts`

**Pre-conditions**

- The authenticated `ProjectOwner` storageState is provisioned by
  `global-setup.ts` (runs once in the main process before any worker starts,
  writes `.auth/ProjectOwner.json`).
- The Projects and Estimates API clients (`projectsApi`, `estimatesApi`
  fixtures) are available and the prod-guard allows the active environment
  (dev or stg).

**Steps**

1. Navigate to `/all-estimates` and wait for the grid and `networkidle`.
2. Click the **Create Estimate** button to open the Create Estimate modal.
3. Assert the modal title reads **Create Estimate**.
4. Wait for `networkidle` (dropdowns hydrate asynchronously).
5. Fill the form via `EstimateModalPage.fillForm()`:
   - **Name**: `Playwright E2E test ${Date.now()}` (unique per invocation).
   - **Estimate ID**: `Playwright Estimate Id`.
   - **Measurement Units**: `Imperial (feet, inches)`.
   - **Submit By Date**: today + 1 year in `MM/DD/YYYY`.
   - **Industry**, **Labor Units**, **Status** — omitted; modal defaults are
     kept (no `selectNgOption` call is issued for these fields).
   - **Project** — omitted; `fillForm` clicks the **Create New Project**
     footer button so the orchestrator provisions the Connect project
     together with the estimate.
6. Click **Create**. Wait for the modal to close (up to 60 s — orchestrator
   creates the Connect project asynchronously after form submission).
7. Navigate back to `/all-estimates` and wait for the grid.
8. Poll up to 2 minutes (5 s intervals) until **"Not Invited to Project"**
   is no longer visible — this confirms the background Connect project
   provisioning has completed.
9. Navigate to `/all-estimates` once more (triggering a fresh
   `GET estimateinfo/allEstimates` response) and capture the response body.
   Extract the `id` and `projectId` of the estimate whose name matches step 5.
   Attach the raw response JSON to the test report for debugging.
   Hard-fail if the estimate is not found: the test cannot clean up what it
   cannot identify.
10. Locate the grid row for the new estimate.

**Expected outcomes**

- The row is visible in the grid.
- **Name** column contains the estimate name from step 5.
- **Project** column also contains the estimate name (the auto-created Connect
  project is named after the estimate), so the grid renders the estimate name
  in exactly **2** `gridcell` elements in the row.
- **Status** column contains `Draft`.
- **Created By** column contains the display name of the logged-in user
  (read from `mepauthenticate` localStorage at runtime — not hard-coded).
- **Created On** column contains today's date (`MM/DD/YYYY`).
- **Submit By Date** column contains the date from step 5.
- **Last Opened By Me** column contains today's date.

**Cleanup (afterEach)**

- DELETE the estimate via `estimatesApi.deleteEstimate(estimateId)`.
- DELETE the auto-created project via `projectsApi.deleteProject(projectId)`.
- Order matters: the project delete will fail if the estimate is still linked.
- Always runs, even if the test failed mid-way.
- IDs are cleared to `undefined` before each async delete call so a test
  retry never double-deletes.
