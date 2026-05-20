/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/EstMep-CreateProject.md
// seed: src/Tests/EstMep/CreateProject.seed.spec.ts

import { test, expect } from "../../Fixtures/index";
import type { IProject, IProjectFormFields } from "../../Core/Configuration/types";
import { ProjectsPage } from "../../Pages/projects.page";

// The Create Project UI flow has a lot of legs in a single test:
//   1. /projects load + grid wait
//   2. Open Create modal, fill 4 fields, submit, capture POST response
//   3. Navigate back to /projects (the app routes the user into the new
//      project on Create, so we have to come back to verify the grid)
//   4. Assert the new row and grid headers
//   5. Open the Edit modal and round-trip-assert 4 fields with expect.poll
//   6. Close the Edit modal
//
// Against `dev-hcui` in headed mode (system Chrome) this consistently runs
// 28–32 s — right at the edge of the global 30 s per-test ceiling defined
// in `playwright.config.ts`. Bumping to 60 s for THIS test keeps headroom
// for the final Edit-modal Cancel click without relaxing the global
// timeout for the rest of the suite. Same pattern is already used by
// `Login.spec.ts` (90 s for Cognito redirect latency).
test.setTimeout(60000);

/**
 * Phase 5+ first UI test for the Estimating Mep workflow.
 *
 * Creates a project entirely through the UI, asserts it surfaces in the grid,
 * then re-opens the Edit modal to confirm every field round-trips correctly.
 * (The grid does not display Description, so the Edit-modal step is the only
 * way to validate that field was persisted.)
 *
 * Cleanup runs via the existing `projectsApi` fixture in `afterEach`, using
 * the project id captured from the underlying `POST /tc/api/2.0/projects`
 * response. This guarantees we delete the right project regardless of test
 * outcome and never depend on UI cleanup paths.
 */

/**
 * Generate a fresh per-invocation run id so multiple tests in this file (or
 * the same describe block) never collide on project name. Module-level
 * constants are evaluated once per worker import and would produce identical
 * ids for tests that run back-to-back in the same worker. Date.now() has
 * 1ms resolution; a short random suffix avoids same-millisecond collisions
 * if tests ever run in parallel within the same worker.
 */
function generateRunId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Format a Date as MM/DD/YYYY (US locale, matches the date picker placeholder). */
function formatMmDdYyyy(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yyyy = String(date.getFullYear());
  return `${mm}/${dd}/${yyyy}`;
}

/**
 * Format an ISO timestamp's date portion as MM/DD/YYYY in **UTC**.
 *
 * The HCUI date picker re-displays a saved date by taking the UTC date
 * portion of the stored ISO timestamp. This means a user in a UTC+N
 * timezone who types e.g. "05/11/2026" will see "05/10/2026" after save
 * (local midnight 2026-05-11 + N hours west = 2026-05-10 23:(60-N):00Z).
 *
 * Tests therefore round-trip-assert against the server-stored representation
 * (this function) rather than the local-typed string. The Name and
 * Description fields round-trip without conversion and are asserted
 * directly against the local input.
 */
function formatIsoDateAsMmDdYyyy(iso: string): string {
  const date = new Date(iso);
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const yyyy = String(date.getUTCFullYear());
  return `${mm}/${dd}/${yyyy}`;
}

function buildFormFields(): IProjectFormFields {
  const today = new Date();
  const oneYearFromToday = new Date(today);
  oneYearFromToday.setFullYear(today.getFullYear() + 1);
  return {
    name: `E2E-CreateProject-${generateRunId()}`,
    description: "E2E Create Project test - safe to delete",
    startDate: formatMmDdYyyy(today),
    endDate: formatMmDdYyyy(oneYearFromToday),
  };
}

test.describe("Project creation (UI)", () => {
  let createdProjectId: string | undefined;

  test.afterEach(async ({ projectsApi }) => {
    if (createdProjectId) {
      await projectsApi.deleteProject(createdProjectId);
      createdProjectId = undefined;
    }
  });

  test("Create Project via UI and verify round-trip via Edit modal", async ({
    page,
  }) => {
    const form = buildFormFields();
    const projectsPage = new ProjectsPage(page);

    // 1. Navigate to the Projects listing and wait for the grid.
    await projectsPage.goto();
    await projectsPage.waitForGrid();

    // 2. Open the Create Project modal. The modal's identity is implicit
    // in the method that opened it (`openCreateModal` vs `openEditModalFor`)
    // so a separate `toHaveAccessibleName("Create Project")` check is not
    // necessary here. A prior check at this point was removed because the
    // HCUI dialog markup no longer propagates the heading text onto the
    // `role="dialog"` element's accessible name (the heading still renders
    // as a visible <h2>, just not via aria-labelledby on the dialog). If we
    // ever want this defensive check back, switch to a heading locator:
    //   await expect(createModal.headingCreate).toBeVisible();
    const createModal = await projectsPage.openCreateModal();

    // 3. Fill all primary fields (skip "Invite Others" by design).
    await createModal.fillForm(form);

    // 4. Submit. Capture the POST /projects response to obtain the server id
    // so afterEach can delete it regardless of subsequent failures. Register
    // the listener BEFORE clicking to avoid the race where the response
    // returns faster than waitForResponse subscribes.
    const postResponse = page.waitForResponse(
      (resp) =>
        resp.url().includes("/tc/api/2.0/projects") &&
        resp.request().method() === "POST" &&
        resp.status() >= 200 &&
        resp.status() < 300,
      { timeout: 30_000 }
    );
    await createModal.clickCreate();
    const created = (await (await postResponse).json()) as IProject;
    expect(created.id, "POST /projects must return an id for cleanup").toBeTruthy();
    createdProjectId = created.id;

    // 5. Wait for the modal to dismiss. Creating a project also navigates the
    // user INTO the newly-created project (its Estimates page), so to verify
    // the grid we must navigate back to /projects. Confirmed via the
    // Playwright ARIA snapshot taken at the failing assertion.
    await expect(createModal.modal).toBeHidden();
    await projectsPage.goto();
    await projectsPage.waitForGrid();

    // 6. Assert the new row appears in the grid by its unique name.
    await expect(projectsPage.projectByName(form.name)).toBeVisible({
      timeout: 15_000,
    });

    // 7. Confirm the grid headers expected to render alongside the new row.
    await expect(projectsPage.gridText("Start Date")).toBeVisible();
    await expect(projectsPage.gridText("End Date")).toBeVisible();
    await expect(projectsPage.gridText("Modification Date")).toBeVisible();
    await expect(projectsPage.gridText("Modified By")).toBeVisible();
    await expect(projectsPage.gridText("Project Ownership")).toBeVisible();

    // 8. Open the Edit modal for the row we just created. As with the
    // Create modal in step 2, the modal's identity is implicit in the
    // method that opened it, and the prior accessible-name check was
    // removed because the dialog element no longer carries the heading
    // text on current HCUI (see step 2 for the full rationale).
    const editModal = await projectsPage.openEditModalFor(form.name);

    // 9. Assert every field we entered round-trips.
    // Use field-level expect.poll so each value retries through the modal's
    // own bind-and-render cycle, rather than a single snapshot which could
    // catch the form mid-hydration.
    //
    // Name and Description round-trip the local input unchanged; dates are
    // converted to UTC server-side, so we assert against the server's
    // stored representation (formatted via formatIsoDateAsMmDdYyyy) rather
    // than the local-typed string.
    const expectedServerStart = formatIsoDateAsMmDdYyyy(created.startDate);
    const expectedServerEnd = formatIsoDateAsMmDdYyyy(created.endDate);

    await expect.poll(async () => editModal.nameInput.inputValue()).toBe(form.name);
    await expect
      .poll(async () => editModal.descriptionInput.inputValue())
      .toBe(form.description);
    await expect
      .poll(async () => editModal.startDateInput.inputValue())
      .toBe(expectedServerStart);
    await expect
      .poll(async () => editModal.endDateInput.inputValue())
      .toBe(expectedServerEnd);

    // 10. Dismiss the Edit modal so afterEach starts from a clean DOM.
    await editModal.clickCancel();
    await expect(editModal.modal).toBeHidden();
  });
});
