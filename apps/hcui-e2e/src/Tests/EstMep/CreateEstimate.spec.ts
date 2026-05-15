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
  // Delete the estimate first (via API using browser fetch), then delete the project via API.
  // Order matters: the project delete may fail if estimates are still linked.
  //
  // Estimate API: DELETE /estimatedata/estimate/{id}  (response body: true)
  //   Executed via page.evaluate() so it runs inside the browser's JavaScript
  //   context. This ensures the browser automatically sends the correct Origin
  //   and Sec-Fetch-* headers that the nginx/API-gateway layer requires. The
  //   token is read from the live mepauthenticate localStorage entry (same
  //   source Angular uses at runtime). The x-application: mep header is added
  //   to satisfy the application-level gateway check.
  // Project API:  DELETE via projectsApi.deleteProject
  test.afterEach(async ({ page, projectsApi, envConfig }) => {
    if (createdEstimateId) {
      const estimateId = createdEstimateId;
      const apiBaseUrl = envConfig.estimatesApiBaseUrl ?? envConfig.baseUrl;
      const result = await page.evaluate(
        async ({ id, baseUrl }: { id: string; baseUrl: string }) => {
          const raw = localStorage.getItem('mepauthenticate') ?? '{}';
          const auth = JSON.parse(raw) as { token?: { accessToken?: string } };
          const token = auth?.token?.accessToken ?? '';
          try {
            const resp = await fetch(`${baseUrl}/estimatedata/estimate/${id}`, {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${token}`,
                'x-application': 'mep',
                Accept: 'application/json, text/plain, */*',
              },
            });
            const body = await resp.text();
            return { ok: resp.ok, status: resp.status, body };
          } catch (err) {
            return { ok: false, status: 0, body: String(err) };
          }
        },
        { id: estimateId, baseUrl: apiBaseUrl }
      );
      if (!result.ok) {
        console.warn(`[cleanup] Estimate delete ${result.status}: ${result.body}`);
      }
      createdEstimateId = undefined;
    }
    if (createdProjectId) {
      await projectsApi.deleteProject(createdProjectId);
      createdProjectId = undefined;
    }
  });

  test('Create Estimate via UI', async ({ page, envConfig }) => {
    const estimateName = 'Playwright E2E test';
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
    await createModal.nameInput.fill(estimateName);
    await createModal.estimateIdInput.fill(estimateId);
    await page.getByLabel('Imperial (feet, inches)', { exact: true }).check();
    await createModal.submitByDateInput.fill(submitByDateStr);
    await createModal.submitByDateInput.press('Tab');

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

    try {
      const resp = await idCapture;
      const body = await resp.json() as unknown;
      const list: IEstimate[] = Array.isArray(body)
        ? body as IEstimate[]
        : Array.isArray((body as Record<string, unknown>)['data'])
          ? (body as Record<string, unknown[]>)['data'] as IEstimate[]
          : [];
      // Pick the most recently created estimate with this name.
      const found = (list
        .filter(e => e.name === estimateName) as Array<IEstimate & { createdDate?: string }>)
        .sort((a, b) => new Date(b.createdDate ?? 0).getTime() - new Date(a.createdDate ?? 0).getTime())[0];
      if (found) {
        createdEstimateId = found.id;
        createdProjectId  = found.projectId;
      }
    } catch (err) {
      console.warn('[cleanup] Could not parse allEstimates response for IDs:', err);
    }

    // ── 8. Locate the estimate row ─────────────────────────────────────────
    const estimateRow = allEstimatesPage.mainContent
      .locator('[data-test-field="name"]')
      .getByText(estimateName, { exact: true })
      .first()
      .locator('xpath=ancestor::tr[1]');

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
