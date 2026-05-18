/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
// spec: specs/EstMep-CreateEstimate.md
// seed: src/Tests/EstMep/CreateEstimate.seed.spec.ts

import { test, expect } from '../../Fixtures/index';
import type { IEstimate } from '../../Core/Configuration/types';
import { AllEstimatesPage } from '../../Pages/all-estimates.page';
import { extractDisplayName } from '../../Auth/token-helper';
import { AUTH_FILE } from '../../Auth/constants';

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
    if (createdEstimateId) {
      const estimateId = createdEstimateId;
      // Clear immediately so a retry never double-deletes, and so the ID is
      // cleared even if deleteEstimate throws.
      createdEstimateId = undefined;
      await estimatesApi.deleteEstimate(estimateId);
    }
    if (createdProjectId) {
      const projectId = createdProjectId;
      // Clear before the async call for the same reason as above.
      createdProjectId = undefined;
      await projectsApi.deleteProject(projectId);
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
    await page.waitForLoadState('networkidle', { timeout: 60_000 });

    // ── 2. Open Create Estimate modal ──────────────────────────────────────
    const createModal = await allEstimatesPage.openCreateModal();
    await createModal.expectTitle('Create Estimate');
    await page.waitForLoadState('networkidle', { timeout: 30_000 });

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

    // ── 4. Submit ──────────────────────────────────────────────────────────
    await expect(createModal.createButton).toBeEnabled({ timeout: 10_000 });
    await createModal.clickCreate();

    await createModal.modal.waitFor({ state: 'hidden', timeout: 60_000 });
    await page.waitForLoadState('networkidle', { timeout: 30_000 });

    // ── 5. Navigate back to All Estimates ──────────────────────────────────
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForGrid();

    // ── 6. Wait for the async Connect project to be provisioned ───────────
    // The grid may initially show "Not Invited to Project" while the Connect
    // project is being created in the background. Refresh every 5 s until it
    // is gone (up to 2 minutes).
    await expect(async () => {
      const count = await allEstimatesPage.mainContent
        .getByText('Not Invited to Project')
        .count();
      if (count > 0) {
        await allEstimatesPage.goto();
        await allEstimatesPage.waitForGrid();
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
    // Name
    await expect(estimateRow).toContainText(estimateName);
    // Project — auto-named after the estimate. The grid renders the estimate name
    // in both the Name cell (aria-colindex="1") and Project cell (aria-colindex="2"),
    // so assert exactly 2 gridcells in this row contain the estimate name.
    await expect(
      estimateRow.getByRole('gridcell').filter({ hasText: estimateName })
    ).toHaveCount(2);
    // Status
    await expect(estimateRow).toContainText('Draft');
    // Created By — the logged-in user
    await expect(estimateRow).toContainText(loggedInUser);
    // Created On — date portion only
    await expect(estimateRow).toContainText(todayStr);
    // Submit By Date — today + 1 year
    await expect(estimateRow).toContainText(submitByDateStr);
    // Last Opened By Me — date portion only
    await expect(estimateRow).toContainText(todayStr);
  });
});
