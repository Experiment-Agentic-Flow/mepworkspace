/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/estimates/create-estimate.md
// seed: src/tests/estimates/create-estimate.seed.spec.ts

import { test, expect } from "../../core/configuration/fixtures";
import { loginToSite } from "../../auth/login-helper";
import { Estimates } from "../../apis/estimates/estimates";
import {
  AUTOMATION_ESTIMATE_NAME_RE,
  extractTokenFromPage,
  extractDisplayNameFromPage,
  deleteLeftoverEstimates,
} from "./estimates-cleanup.helper";
import { EstimatesPage } from "../../pages/estimates.page";
import { CreateEstimateDialog, EstimateSpreadsheetPage } from "../../pages/estimate-spreadsheet.page";
import { CREATE_ESTIMATE_DATA as data } from "./create-estimate.data";

/**
 * Matches a UUID v4 (RFC-4122) in a URL path segment.
 * - Position 13 is fixed to `4`  (version nibble).
 * - Position 17 is one of `[89ab]` (variant bits).
 */
const UUID_RE = /[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}/;

test.setTimeout(120_000);

test.describe("Create Estimate", () => {
  // serial mode makes the isolation contract explicit: shared describe-scope
  // variables (estimateId, apiToken, …) are only safe because Playwright
  // guarantees one test at a time within a serial describe block.
  // Without this, enabling --fully-parallel at the project level could cause
  // a concurrent afterEach to read a sibling test's estimateId.
  test.describe.configure({ mode: "serial" });

  let estimateName: string;
  let estimateId: string | null = null;
  let ownerName: string;
  let createdAt: Date;
  /** Cached API token — set once after login, reused in afterEach cleanup. */
  let apiToken: string;

  test.beforeEach(() => {
    estimateName = `Estimate ${Date.now()}`;
    estimateId = null;
    ownerName = "";
    apiToken = "";
  });

  test.afterEach(async ({ page, request, envConfig }, testInfo) => {
    // Always attempt API cleanup regardless of test outcome.
    // Uses the token cached in the test body (apiToken), falling back to
    // a fresh extraction in case the test failed before caching it.
    if (estimateId && /^[a-f0-9-]{36}$/.test(estimateId)) {
      try {
        const token = apiToken || (await extractTokenFromPage(page));
        if (token) {
          const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
          const api = new Estimates(request, token, apiBaseUrl);
          await api.deleteEstimate(estimateId);
        } else {
          expect
            .soft("", "[afterEach] Could not extract bearer token for API cleanup")
            .toBeTruthy();
        }
      } catch (e) {
        const safeId = estimateId.replace(/[^a-f0-9-]/g, "");
        const msg = `[afterEach] Failed to delete estimate "${safeId}": ${e instanceof Error ? e.message : String(e)}`;
        console.error(msg);
        expect.soft(false, msg).toBe(true);
      }
    }
    // On failure the page is intentionally left open so Playwright can capture
    // a final screenshot and trace before tearing down the context.
    if (testInfo.status === "passed" || testInfo.status === "skipped") {
      await page.close();
    }
  });

  test("Create Estimate and verify details on spreadsheet page and estimates grid", async ({
    page,
    request,
    getLogin,
    envConfig,
  }) => {
    const estimatesPage = new EstimatesPage(page);
    const createDialog = new CreateEstimateDialog(page);
    const spreadsheetPage = new EstimateSpreadsheetPage(page);

    // Login
    const login = getLogin("ProjectOwner");
    await loginToSite(page, login, envConfig.baseUrl, envConfig.automationLogin ?? true);
    await estimatesPage.content.waitFor({ state: "visible", timeout: 30_000 });

    // Cache the bearer token and display name from the same localStorage entry —
    // both helpers read mepauthenticate once; extractDisplayNameFromPage decodes
    // the JWT in Node rather than making a second page.evaluate call.
    apiToken = await extractTokenFromPage(page);
    ownerName = await extractDisplayNameFromPage(page);

    // Pre-test cleanup: remove any leftover automation estimates from previous
    // failed runs so they don't pollute the grid assertions.
    if (apiToken) {
      const apiBaseUrl = envConfig.platformServicesApiBaseUrl ?? envConfig.baseUrl;
      const api = new Estimates(request, apiToken, apiBaseUrl);
      const deleted = await deleteLeftoverEstimates(api);
      console.log(`[beforeTest] Cleaned up ${deleted} leftover automation estimate(s).`);
      const remaining = (await api.listEstimates()).filter(
        (e) => typeof e.name === "string" && AUTOMATION_ESTIMATE_NAME_RE.test(e.name)
      );
      expect
        .soft(remaining.length, `${remaining.length} automation estimate(s) still remain after pre-test cleanup`)
        .toBe(0);
    }

    // 1. Navigate to /estimates and wait for the estimates grid to fully render
    await estimatesPage.goto();

    // 2. Click the Create Estimate button
    await estimatesPage.createEstimateButton.click();

    // 3. Enter the estimate name
    await createDialog.nameInput.fill(estimateName);

    // 4. Enter the size
    await createDialog.sizeInput.fill(data.jobSize);

    // 5. Open the Units custom SelectBox and choose "ton"
    // The Units field renders as a custom SelectBox: click the input (placeholder="Choose")
    // to open the popup list, then click the listitem with the exact text "ton".
    await createDialog.unitsSelectTrigger.click();
    await createDialog.unitOption(data.jobUnit).click();

    // 6. Click the Create button to confirm creation
    createdAt = new Date();
    await createDialog.createButton.click();

    // Wait for navigation to the new estimate's spreadsheet page (URL contains a UUID)
    await page.waitForURL(
      (url) => url.pathname.includes("/estimates/") && UUID_RE.test(url.pathname),
      { timeout: 30_000 }
    );

    const idMatch = new URL(page.url()).pathname.match(
      new RegExp(`/estimates/(${UUID_RE.source})`)
    );
    estimateId = idMatch?.[1] ?? null;
    expect(estimateId, "Expected a valid UUID estimate ID in the URL").toBeTruthy();

    // 7. Wait for the spreadsheet page to fully load — dismiss any loading indicator
    await spreadsheetPage.waitForLoad();

    // 8. Open the Estimate Info side panel and wait for it to become visible
    await spreadsheetPage.openEstimateInfoPanel();

    // 9. Assert: estimate name is shown in the Estimate Info panel heading
    await expect(spreadsheetPage.estimateNameHeading(estimateName)).toBeVisible();

    // 10. Assert: size "1,000" is shown in the Estimate Info panel
    // Job Size renders as a labeled textbox (input). The entered value is formatted per locale.
    await expect(spreadsheetPage.jobSizeInput).toHaveValue(data.jobSizeFormatted);

    // 11. Assert: unit is shown in the Estimate Info panel
    await expect(spreadsheetPage.jobUnitInput).toHaveValue(data.jobUnit);

    // 12. Navigate back to /estimates and wait for the grid to render
    await estimatesPage.goto();

    // 13-14. Assert: the estimate name is visible in the grid
    const estimateNameCell = estimatesPage.estimateNameCell(estimateName);
    await expect(estimateNameCell).toBeVisible();

    // One level up from the name cell is the row container div.
    const estimateRow = estimatesPage.estimateRow(estimateName);

    // 15. Assert: Owner column shows the logged-in user's identity
    // The grid shows the owner's display name / email; use the portion before "@" as a partial match
    if (ownerName) {
      const ownerPartial = ownerName.split("@")[0] || ownerName;
      await expect(estimateRow.getByText(new RegExp(ownerPartial, "i"))).toBeVisible();
    }

    // 16. Assert: Last Modified column shows today's date (format: "Jun 5, 2026, HH:MM AM")
    const shortMonth = createdAt.toLocaleDateString("en-US", { month: "short" }); // "Jun"
    const shortYear = String(createdAt.getFullYear());                             // "2026"
    await expect(estimateRow.getByText(new RegExp(`${shortMonth}.*${shortYear}`))).toBeVisible();
  });
});
