# EstMep - Create Project (UI) Test Plan

## Application overview

HCUI's Projects page (`/projects`) lists every Connect project the authenticated
account can access. Users can:

- Create a new project from a modal dialog (Create Project button, top-right).
- Edit a project's details from the same form, reached by selecting a row and
  clicking the pencil icon in the grid toolbar.
- Delete a project via the trash icon (out of scope here).

The Create / Edit modal exposes five fields:

| Field                          | Required | Notes                                            |
|--------------------------------|----------|--------------------------------------------------|
| Name                           | Yes      | Free text, max 200 chars.                        |
| Description                    | No       | Up to 1024 chars, multi-line.                    |
| Start Date                     | No       | `MM/DD/YYYY` via date picker.                    |
| End Date                       | No       | `MM/DD/YYYY` via date picker.                    |
| Invite Others To This Project  | No       | Email field. Out of scope for the first test.    |

The grid surface only shows Name, Start Date, End Date, Modification Date,
Modified By, Project Ownership. Description and Invite Others are **never**
visible in the grid, so any round-trip test must re-open the Edit modal to
assert they were persisted.

## Test scenarios

### 1. Create Project (UI) and verify round-trip via Edit modal

**Seed:** `src/tests/est-mep/create-project.seed.spec.ts`

**Pre-conditions**

- The authenticated `ProjectOwner` storageState is provisioned by the
  workspace-level `global-setup.ts` (declared via `globalSetup` in
  `playwright.config.ts`) and refreshed per-worker by the
  `loggedInContext` fixture (`src/fixtures/index.ts`), which the
  `EstMep-ProjectOwner` Playwright project's tests opt into.
- The Projects API client (`projectsApi` fixture) is available and the
  prod-guard allows the active environment (dev or stg).

**Steps**

1. Navigate to `/projects` and wait for the grid to render.
2. Click the **Create Project** button in the top-right of the grid.
3. In the modal that opens, fill:
   - **Name**: `E2E-CreateProject-<run-id>` (run-id is unique per worker
     invocation — `Date.now().toString(36)` — to avoid collisions).
   - **Description**: a known sentinel string with a recognisable prefix
     (e.g. `"E2E Create Project test - safe to delete"`).
   - **Start Date**: today in `MM/DD/YYYY`.
   - **End Date**: today + 1 year in `MM/DD/YYYY`.
   - Leave **Invite Others** empty.
4. Click **Create**. The test must capture the `id` returned by the underlying
   `POST /tc/api/2.0/projects` response so cleanup can delete the right
   project regardless of the run's outcome.
5. Wait for the modal to close.

**Expected outcomes**

- The new row appears in the grid identified by the unique Name.
- Grid columns visible alongside the new row: **Start Date**, **End Date**,
  **Modification Date**, **Modified By**, **Project Ownership**.

**Then** (round-trip verification)

6. Click the new row to select it (the toolbar's Edit icon becomes enabled).
7. Click the toolbar's **Edit** (pencil) icon.
8. Wait for the Edit modal to render.

**Expected outcomes**

- Modal heading reads **Edit Project**.
- `Name`, `Description`, `Start Date`, `End Date` field values **exactly match**
  what was entered in step 3.

**Cleanup (afterEach)**

- DELETE the project via `projectsApi.deleteProject(id)`, using the id captured
  in step 4. Always runs, even if the test failed mid-way.

## Non-goals for this first test

- Invite Others — requires a real, inviteable account.
- Validation behaviour (e.g. empty Name) — covered by future scenarios.
- Bulk operations / multi-select — out of scope.
- Date picker calendar widget interactions — we type the date directly into
  the input.
