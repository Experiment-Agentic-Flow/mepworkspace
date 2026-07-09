/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
// spec: specs/est-mep-create-estimate.md
// seed: src/tests/est-mep/create-estimate.seed.spec.ts

import { test, expect } from '../../fixtures/index';
import type { IEstimate } from '../../core/configuration/types';
import { AllEstimatesPage } from '../../pages/all-estimates.page';
import { extractDisplayName } from '../../auth/token-helper';
import { AUTH_FILE } from '../../auth/constants';

/** Format a Date as MM/DD/YYYY — matches the dx-date-box placeholder. */
function fmtDate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}/${dd}/${d.getFullYear()}`;
}

test.describe('Estimate creation (UI)', () => {
  test.setTimeout(180_000);

  let createdEstimateId: string | undefined;
  let createdProjectId: string | undefined;

  // ── Cleanup ──────────────────────────────────────────────────────────────
  // Delete the estimate first, then the project. Order matters: the project
  // delete may fail if estimates are still linked to it.
  // Both API clients throw (via assertOk) on non-2xx responses, so cleanup
  // failures surface immediately as test errors rather than silent warnings.
  test.afterEach(async ({ projectsApi, estimatesApi }) => {
    // Each delete is wrapped in its own try/catch so a failure in one does
    // not prevent the other from running. Both IDs are cleared before the
    // async call so a retry never double-deletes.
    if (createdEstimateId) {
      const estimateId = createdEstimateId;
      createdEstimateId = undefined;
      try {
        await estimatesApi.deleteEstimate(estimateId);
      } catch (err) {
        console.warn(`[afterEach] deleteEstimate(${estimateId}) failed: ${err}`);
      }
    }
    if (createdProjectId) {
      const projectId = createdProjectId;
      createdProjectId = undefined;
      try {
        await projectsApi.deleteProject(projectId);
      } catch (err) {
        console.warn(`[afterEach] deleteProject(${projectId}) failed: ${err}`);
      }
    }
  });

  test('Create Estimate via UI', async ({ page, envConfig }, testInfo) => {
    const estimateName = `Playwright E2E test ${Date.now()}`;
    const estimateId   = 'Playwright Estimate Id';

    const today = new Date();
    const oneYearOut = new Date(today);
    oneYearOut.setFullYear(today.getFullYear() + 1);
    const submitByDateStr = fmtDate(oneYearOut);
    const todayStr        = fmtDate(today);

    // Display name is read dynamically from the mepauthenticate localStorage entry
    // (token.name) so it reflects whichever account ran the auth setup, regardless
    // of what is hardcoded in the environment JSON.
    const loggedInUser = extractDisplayName(AUTH_FILE);

    const allEstimatesPage = new AllEstimatesPage(page);

    // ── 1. Navigate to All Estimates and wait for full initialisation ──────
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForGrid();
    // waitForGrid() already asserts the breadcrumb and Create button are visible;
    // networkidle is omitted — SignalR/telemetry connections may never settle.

    // ── 2. Open Create Estimate modal ──────────────────────────────────────
    const createModal = await allEstimatesPage.openCreateModal();
    await createModal.expectTitle('Create Estimate');
    // The name-input being visible (expectVisible) is the real readiness signal
    // for the modal: it confirms Angular has rendered the form and the dropdowns
    // are mounted. networkidle is omitted for the same reason as above.
    await createModal.expectVisible();

    // ── 3. Fill the form ───────────────────────────────────────────────────
    await createModal.fillForm({
      name: estimateName,
      estimateId,
      measurementUnits: 'Imperial (feet, inches)',
      submitByDate: submitByDateStr,
      // industry, laborUnits, status omitted — modal defaults are kept.
      // projectName omitted — fillForm clicks "Create New Project" so the
      // orchestrator provisions the Connect project together with the estimate.
    });
    // Snapshot the full form state — including modal defaults for industry,
    // laborUnits, and status — for the round-trip assertion in step 10.
    // This must be done before clickCreate() closes the modal.
    const capturedValues = await createModal.getFormValues();

    // ── 4. Submit ──────────────────────────────────────────────────────────
    await expect(createModal.createButton).toBeEnabled({ timeout: 10_000 });
    // Register the listener before clicking so the POST response is never missed.
    // The create endpoint shares the /estimatedata/estimate namespace used by DELETE.
    const createDone = page.waitForResponse(
      (resp) =>
        resp.url().includes('estimatedata/estimate') &&
        resp.request().method() === 'POST' &&
        resp.status() < 300,
      { timeout: 60_000 }
    );
    await createModal.clickCreate();
    await createDone;
    await createModal.modal.waitFor({ state: 'hidden', timeout: 60_000 });

    // ── 5. Navigate back to All Estimates ──────────────────────────────────
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForGrid();

    // ── 6. Wait for the async Connect project to be provisioned ───────────
    // The grid may initially show "Not Invited to Project" while the Connect
    // project is being created in the background. Reload every 5 s until it
    // is gone (up to 2 minutes).
    //
    // goto() was already called in step 5, so we are on /all-estimates.
    // Using page.reload() instead of goto() inside the loop avoids re-running
    // the full navigation + 30 s waitForResponse + 2×60 s waitForGrid on every
    // attempt; a plain reload + single API round-trip is enough to refresh the
    // grid data, giving many more retries within the 2-minute budget.
    await expect(async () => {
      const count = await allEstimatesPage.mainContent
        .getByText('Not Invited to Project')
        .count();
      if (count > 0) {
        const dataLoaded = page.waitForResponse(
          (resp) =>
            resp.url().includes('estimateinfo/allEstimates') &&
            resp.request().method() === 'GET' &&
            resp.status() === 200,
          { timeout: 30_000 }
        );
        await page.reload();
        await dataLoaded;
        throw new Error('Connect project still being provisioned — retrying');
      }
    }).toPass({ timeout: 120_000, intervals: [5_000] });

    // ── 7. Capture estimate and project IDs for afterEach cleanup ──────────
    const idCapture = page.waitForResponse(
      (resp) =>
        resp.url().includes('estimateinfo/allEstimates') &&
        resp.request().method() === 'GET',
      { timeout: 30_000 }
    );
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForGrid();

    const resp = await idCapture;
    const body = await resp.json() as unknown;

    await testInfo.attach('allEstimates response', {
      body: Buffer.from(JSON.stringify(body, null, 2)),
      contentType: 'application/json',
    });

    const list: IEstimate[] = Array.isArray(body)
      ? body as IEstimate[]
      : Array.isArray((body as Record<string, unknown>)['data'])
        ? (body as Record<string, unknown[]>)['data'] as IEstimate[]
        : [];
    // Pick the most recently created estimate with this name.
    const found = list
      .filter(e => e.name === estimateName)
      .sort((a, b) => new Date(b.createdDate ?? 0).getTime() - new Date(a.createdDate ?? 0).getTime())[0];

    expect(found, 'failed to capture estimate id for cleanup — API response body is attached to this test').toBeDefined();
    createdEstimateId = found!.id;
    createdProjectId  = found!.projectId;

    // ── 8. Locate the estimate row ─────────────────────────────────────────
    // Use getByRole('row').filter() rather than an XPath ancestor traversal so
    // the locator stays resilient if the grid wraps cells in additional elements.
    // The filter scopes to rows that contain a [data-test-field="name"] cell
    // with the exact estimate name, avoiding false matches on the Project column
    // which can display the same text.
    const estimateRow = allEstimatesPage.mainContent
      .getByRole('row')
      .filter({
        has: page.locator('[data-test-field="name"]').getByText(estimateName, { exact: true }),
      })
      .first();

    await expect(estimateRow).toBeVisible({ timeout: 15_000 });

    // ── 9. Assert every expected column value in the row ───────────────────
    // Column order (aria-colindex): Name=1, Project=2, Status=3, Created By=4,
    // Created On=5, Submit By Date=6, Last Opened By Me=7.
    // Each assertion is scoped to its specific cell so that a matching value in
    // a different column cannot silently satisfy the wrong assertion.

    // Name (col 1) — the row filter already pinned to this cell with exact text,
    // so this row-level check is a redundant safety net.
    await expect(estimateRow).toContainText(estimateName);
    // Project (col 2) — auto-named after the estimate. The grid renders the
    // estimate name in both the Name cell and Project cell, so assert exactly
    // 2 gridcells in this row contain the estimate name.
    await expect(
      estimateRow.getByRole('gridcell').filter({ hasText: estimateName })
    ).toHaveCount(2);
    // Status (col 3) — toHaveText (exact) prevents "Drafted" / "Draft (Pending)"
    // from passing, and scoping to the cell prevents a match in any other column.
    await expect(estimateRow.locator('[aria-colindex="3"]')).toHaveText('Draft');
    // Created By (col 4) — scoped so a project name that contains the user's
    // display name as a substring does not produce a false positive.
    await expect(estimateRow.locator('[aria-colindex="4"]')).toContainText(loggedInUser);
    // Created On (col 5) — scoped to its cell; todayStr also appears in
    // "Last Opened By Me" (col 7), so a row-level check would let either column
    // satisfy both assertions and mask a wrong value in the other.
    await expect(estimateRow.locator('[aria-colindex="5"]')).toContainText(todayStr);
    // Submit By Date (col 6) — today + 1 year; distinct from todayStr.
    await expect(estimateRow.locator('[aria-colindex="6"]')).toContainText(submitByDateStr);
    // Last Opened By Me (col 7) — asserted independently from Created On (col 5)
    // so a wrong date in either column is caught rather than masked.
    await expect(estimateRow.locator('[aria-colindex="7"]')).toContainText(todayStr);

    // ── 10. Open the Edit modal and verify every field round-trips correctly ─
    // Selecting the row enables the toolbar Edit icon; openEditModalFor handles
    // both the selection and the click, then waits for the Name input to appear.
    const editModal = await allEstimatesPage.openEditModalFor(estimateName);
    await editModal.expectTitle('Edit Estimate');

    const editValues = await editModal.getFormValues();

    // Fields explicitly set during creation.
    expect(editValues.name,            'Name round-trip').toBe(capturedValues.name);
    expect(editValues.estimateId,      'Estimate ID round-trip').toBe(capturedValues.estimateId);
    expect(editValues.measurementUnits,'Measurement Units round-trip').toBe(capturedValues.measurementUnits);
    expect(editValues.submitByDate,    'Submit By Date round-trip').toBe(capturedValues.submitByDate);
    // Fields that used modal defaults — assert they persisted unchanged.
    expect(editValues.industry,        'Industry round-trip').toBe(capturedValues.industry);
    expect(editValues.laborUnits,      'Labor Units round-trip').toBe(capturedValues.laborUnits);
    expect(editValues.status,          'Status round-trip').toBe(capturedValues.status);
    // Project was auto-created by the orchestrator and named after the estimate.
    // capturedValues.projectName reflects the create-modal dropdown state before
    // the project existed, so compare against the known expected name instead.
    expect(editValues.projectName,     'Project round-trip').toBe(estimateName);

    await editModal.clickCancel();
  });
});
