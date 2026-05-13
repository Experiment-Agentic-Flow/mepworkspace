/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/EstMep-EstimateItemTakeoff.md
// seed: src/Tests/EstMep/Estimate.seed.spec.ts

import { test, expect } from "../../Fixtures/index";
import type { IEstimateLineItem } from "../../Core/Configuration/types";
import { ProjectsPage } from "../../Pages/projects.page";
import { EstimatePage } from "../../Pages/estimate.page";

/**
 * HON-38253 — Estimate Item Takeoff via UI (with audit-trail validation).
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture so subsequent takeoff-type tests can
 * reuse the same Estimate. Step 7 (Delete the Estimate line item via API)
 * runs in `afterEach` so cleanup happens even on test failure.
 *
 * Steps 2-6 are driven through the UI:
 *   2. Double-click the estimate, open the "Estimate Item" tab.
 *   3. Click Create Item, fill description + count, Commit.
 *   4. Select the new row, click Takeoff.
 *   5. Enter count quantity, Commit.
 *   6. Verify the audit trail grid contains the expected row + cells.
 */

/**
 * Generate a fresh per-invocation run id so multiple tests in the file
 * never collide on item description. Same construction as HON-38228's
 * CreateProject test (per-call lazy + random suffix) — ensures the
 * description is unique even when two tests run within 1 ms.
 */
function generateRunId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

test.describe("Estimate Item Takeoff (UI)", () => {
  // The takeoff workflow involves two separate Commit cycles plus
  // audit-trail hydration. When this test is the first to use the
  // worker-scoped `sharedTakeoffEstimate` fixture in a worker, it also
  // pays the ~60 s estimate-orchestrator saga cost on top.
  test.setTimeout(240_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItem(
          estimateIdForCleanup,
          createdLineItemId
        );
      } catch (e) {
        // Surface the failure so a stale line item doesn't silently
        // accumulate, but don't fail the test result on cleanup alone.
        console.warn(
          `[EstimateItemTakeoff] Failed to delete line item ${createdLineItemId} ` +
            `from estimate ${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("create line item, retakeoff, and verify audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    test.fixme(
      true,
      "Blocked on the same DevExtreme dblclick navigation issue documented " +
        "in Estimate.seed.spec.ts. The fixture, types, API client, and POMs " +
        "are all wired up — once the gesture issue is resolved, this test " +
        "is expected to pass without further changes."
    );

    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    const description = `E2E-LineItem-${generateRunId()}`;
    const initialCount = "5";
    const additionalCount = "3";

    // Step 2 — Double-click the estimate, open the Estimate Item tab.
    const projectsPage = new ProjectsPage(page);
    await projectsPage.goToProjectEstimates(
      sharedTakeoffEstimate.projectId,
      sharedTakeoffEstimate.projectName
    );
    await projectsPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();
    const itemsTab = await estimatePage.openEstimateItemsTab();

    // Step 3 — Click Create Item, fill description + count, Commit.
    // Capture the line-item create POST BEFORE clicking Commit so the
    // listener is registered before the request fires (same race-prevention
    // pattern HON-38228 introduced for project creation).
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST" &&
        resp.status() >= 200 &&
        resp.status() < 300,
      { timeout: 30_000 }
    );

    const createPanel = await itemsTab.clickCreateItem();
    await createPanel.fillForm({ description, count: initialCount });
    await createPanel.clickCommit();

    const created = (await (await createLineItemResponse).json()) as IEstimateLineItem;
    expect(
      created.id,
      "POST /estimatelineitem/v1/{estimateId}/components/create must return a line item id for cleanup"
    ).toBeTruthy();
    createdLineItemId = created.id;

    // The panel auto-closes once the create succeeds — confirm before
    // moving on so the takeoff button isn't hidden behind a stale panel.
    await expect(createPanel.panel).toBeHidden({ timeout: 15_000 });

    // The newly-created line item appears in the items grid.
    await expect(itemsTab.rowByDescription(description).first()).toBeVisible({
      timeout: 15_000,
    });

    // Step 4 — Select the new row and click Takeoff.
    await itemsTab.selectRow(description);
    const takeoffPanel = await itemsTab.clickTakeoff();

    // Step 5 — Enter the count quantity and click Commit.
    await takeoffPanel.fillCount(additionalCount);
    await takeoffPanel.clickCommit();
    await expect(takeoffPanel.commitButton).toBeHidden({ timeout: 15_000 });

    // Step 6 — Verify the audit-trail grid was updated.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Field-level expect.poll so each cell retries through the grid's
    // hydration cycle rather than failing on a single-shot snapshot — a
    // lesson from HON-38228's review.
    await expect.poll(
      async () => auditTrail.rowByDescription(description).count(),
      { timeout: 30_000 }
    ).toBeGreaterThan(0);

    // The row must exist, and the description cell on it must equal what
    // we typed (proves the right entry surfaced, not just any entry).
    await expect
      .poll(async () => {
        const cell = await auditTrail.cellOnRow(description, "itemDescription");
        return (await cell.innerText()).trim();
      })
      .toBe(description);

    // Both takeoffs combine into a single "count" cell on the line item's
    // audit-trail row (initial count from Create panel + additional count
    // from Takeoff panel). The product accumulates them; assert against
    // the sum so the test matches actual app behaviour rather than a
    // contrived per-takeoff value.
    const expectedTotalCount = String(
      Number(initialCount) + Number(additionalCount)
    );
    await expect
      .poll(async () => {
        const cell = await auditTrail.cellOnRow(description, "count");
        return (await cell.innerText()).trim();
      })
      .toBe(expectedTotalCount);
  });
});
