/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-item-takeoff-with-drawing.md
// seed: src/tests/est-mep/drawing.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";

/**
 * HON-38763 — Estimate Item Takeoff on a drawing-bearing estimate (UI),
 * with backend-driven audit-trail verification.
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedDrawingTakeoffEstimate` fixture. The estimate is persistent —
 * provisioned once per environment by drawing.seed.spec.ts (HON-38503) —
 * so the converted drawing and calibrated scale are guaranteed to be in
 * place before this test runs. Step 5 (Delete the line item via API) runs
 * in `afterEach` so cleanup happens even on test failure.
 *
 * Steps 2-4 are driven through the UI:
 *   2. Navigate to /all-estimates and double-click the drawing-bearing
 *      estimate. Because it has a converted drawing the router navigates
 *      directly to /graphical-takeoff — no intermediate /takeoff-options
 *      stop. The same goToEstimate() + waitForReady() helpers handle both
 *      routing outcomes transparently.
 *   3. Open the Estimate Item tab, click Create Item, fill description +
 *      count + price + price unit + labor + labor unit, and Commit. The
 *      Commit is the takeoff event — the audit trail is hydrated as part
 *      of the create transaction, so no separate "Takeoff → count →
 *      Commit" cycle is needed.
 *   4. Verify the audit trail grid was updated. Every Expected value comes
 *      directly from the create-POST response body (no hard-coded
 *      literals). Formula-derived columns (netPrice, priceTotal,
 *      laborTotal, discountMultiplier) are excluded via skipFields because
 *      they shift between pricing regions and locale formats.
 */
test.describe("Estimate Item Takeoff on Drawing-Bearing Estimate (UI)", () => {
  // 300 s: covers the sharedDrawingTakeoffEstimate fixture's reachability
  // + drawing-list checks (~5-10 s), goToEstimate's 2×90 s dblclick retry
  // window on cold paths, and the post-commit panel/grid interactions
  // including audit-trail hydration (up to 60 s combined).
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so afterEach does not have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Defensive belt-and-braces reset at the start of each test. The
  // afterEach below is the primary guard; beforeEach makes each test
  // self-contained so a future test added to this describe block cannot
  // accidentally inherit a stale id from a prior run even if afterEach
  // is somehow bypassed. See estimate-item-takeoff.spec.ts for the full
  // rationale behind the two-reset pattern.
  test.beforeEach(() => {
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  // Step 5 — Delete the line item via the takeoff orchestrator API.
  // estimatesApi.deleteLineItem POSTs to
  // /takeofforchestrators/takeofforchestrator/delete with
  // { estimateLineItemIdList: [id], annotationGroupIdList: [], ... }.
  // annotationGroupIdList is empty because the item was created via the
  // Create Item panel (no canvas annotation was drawn).
  // Cleanup failure is logged at console.error (visible in CI dashboards)
  // but does NOT fail the test result — consistent with the suite-wide
  // convention in estimate-item-takeoff.spec.ts,
  // estimate-item-takeoff-length.spec.ts, and estimate-assembly-takeoff.spec.ts.
  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItem(
          estimateIdForCleanup,
          createdLineItemId
        );
      } catch (e) {
        // `console.error` rather than `console.warn`: CI log dashboards
        // (Bitbucket Pipelines, Jenkins) surface error-level lines
        // prominently. Cleanup failures accrue stale line items over time
        // and only matter in aggregate — they should be visible without
        // becoming a test failure.
        console.error(
          `[EstimateItemTakeoffWithDrawing] Failed to delete line item ` +
            `${createdLineItemId} from estimate ${estimateIdForCleanup}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("create line item on drawing-bearing estimate and verify audit-trail row", async ({
    page,
    sharedDrawingTakeoffEstimate,
  }) => {
    // Step 1 — The sharedDrawingTakeoffEstimate worker fixture has already
    // resolved the persistent drawing-bearing estimate from env config:
    //   - GET /estimatedata/estimate/{id}            — reachability check
    //   - drawingsApi.listDrawingsForEstimate(id)     — drawing/scale check
    // Both must pass before this test body runs; if either fails the
    // fixture throws and the test is marked as failed before this line.

    // Assign estimateIdForCleanup BEFORE any UI step so afterEach can
    // still delete the line item if the test throws during navigation
    // (e.g. the /graphical-takeoff resolver cancels or dblclick retries
    // are exhausted). createdLineItemId is set later, ONLY after the
    // id-truthy assertion passes — the afterEach guard then correctly
    // skips DELETE when the POST returned no id.
    estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;

    const description = `E2E-LineItem-Drawing-${generateRunId()}`;
    // Pricing / labor inputs — same values as the non-drawing count
    // scenario (estimate-item-takeoff.spec.ts) so both tests exercise
    // the same panel surface and audit-trail columns consistently.
    const initialCount = "5";
    const price = "20";
    const priceUnit = "100";
    const labor = "2";
    const laborUnit = "50";

    // Step 2 — Land on /all-estimates (the post-login home), wait for the
    // drawing-bearing estimate row to surface, and double-click it.
    //
    // Why /all-estimates and not /projects → project → estimate dblclick:
    //   /all-estimates is the natural target of the post-login
    //   navigateToHome effect, so reaching it first lets the bootstrap
    //   chain (SessionAcquired → loadFeatureFlagsByGroup →
    //   loadWbsReferenceData → setCustomerForest) settle here. This primes
    //   customerForestId in NgRx state, which the WbsNodesResolver on
    //   /graphical-takeoff requires — without it the resolver's
    //   combineLatest → take(1) → filter pipeline completes silently and
    //   Angular cancels the navigation.
    //
    // Because sharedDrawingTakeoffEstimate is a persistent estimate (not
    // just created this worker run), the row is always present in the grid;
    // waitForEstimateRow exits on the first sub-second cell wait.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedDrawingTakeoffEstimate.estimateName
    );

    // goToEstimate uses resilientDblClickRow which waits for the URL to
    // match /(estimate-takeoff|graphical-takeoff|takeoff-options|
    // estimate-landing-page)/. A drawing-bearing estimate routes to
    // /graphical-takeoff — already included in the pattern, no additional
    // handling needed.
    await allEstimatesPage.goToEstimate(
      sharedDrawingTakeoffEstimate.estimateName
    );

    const estimatePage = new EstimatePage(page);
    // waitForReady uses Promise.any over the sidebar-visible path and the
    // takeoff-options-landing path. Drawing-bearing estimates go directly
    // to the graphical takeoff sidebar (#estimateTakeoffCustomItem becomes
    // visible); the "Continue without drawings" button
    // (#btnNavigateAuditTrail) never appears.
    await estimatePage.waitForReady();

    // Step 2e — Open the Estimate Item tab (#estimateTakeoffCustomItem).
    // Awaits EstimateItemsTabPage.expectVisible() (Create Item button
    // visible inside #customItemsTakeoffContainer) before returning.
    const itemsTab = await estimatePage.openEstimateItemsTab();

    // Step 3 — Capture the create-POST listener BEFORE clicking Create
    // Item so the listener cannot miss the request regardless of how fast
    // the panel submits (HON-38228 race-prevention pattern).
    // Predicate matches URL + method only — NOT status — so a server-side
    // 4xx surfaces through the explicit response.ok() check below instead
    // of leaving waitForResponse blocked indefinitely.
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 30_000 }
    );

    const createPanel = await itemsTab.clickCreateItem();

    // Step 3b — Fill description + count + price + price unit + labor +
    // labor unit. measureType is left at the default "Count Based".
    await createPanel.fillForm({
      description,
      count: initialCount,
      price,
      priceUnit,
      labor,
      laborUnit,
    });
    await createPanel.clickCommit();

    // Unpack in two steps for readability — matches the HON-38253 /
    // HON-38322 / HON-38340 / HON-38344 idiom across the suite.
    const createResponse = await createLineItemResponse;
    if (!createResponse.ok()) {
      const body = await createResponse.text().catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateItemTakeoffWithDrawing] POST /estimatelineitem/v1/` +
          `.../components/create returned ` +
          `${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;

    expect(
      created.id,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a line item id for cleanup. Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();
    // Assign ONLY after the truthy assertion so afterEach skips DELETE
    // when the POST returned no id (no stale resource to clean up).
    createdLineItemId = created.id;

    expect(
      created.itemDescription,
      `POST /estimatelineitem/v1/{estimateId}/components/create must return ` +
        `a non-empty itemDescription for audit-trail row matching. ` +
        `Response body: ${JSON.stringify(created)}`
    ).toBeTruthy();

    // Stability gate — the panel auto-closes once the create succeeds.
    // Confirm before switching tabs so the tab click is not racing the
    // panel-close animation.
    await expect(createPanel.panel).toBeHidden({ timeout: 15_000 });

    // Step 4 — Verify the audit-trail grid was updated. The Create-Item
    // commit emits the takeoff event atomically so the row is already
    // present by the time we switch tabs — no separate Takeoff cycle needed.
    //
    // openAuditTrailTab handles both layout variants transparently:
    //   - Legacy tab layout:     clicks #estimateTakeoffAuditTrail.
    //   - Adaptive split-pane:  #auditTrailGrid is already mounted; no
    //                            click needed.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate — produces a focused "no row matched description"
    // failure before the full-snapshot poll runs its diff against an empty
    // record. Both polls carry independent 30 s windows; combined
    // worst-case 60 s — well within the 300 s test budget.
    await expect
      .poll(
        async () =>
          auditTrail.rowByDescription(created.itemDescription!).count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThan(0);

    // Backend-driven cell verification. Every Expected value comes from
    // the `created` POST response; no test-side literals or formulas.
    //
    // skipFields — formula-derived columns excluded because they shift
    //   between pricing regions and locale formats. The inputs that feed
    //   the formulas (unitPrice, labor, priceQuantity, laborQuantity,
    //   count) ARE verified via the BACKEND_TO_GRID_FIELD mapping.
    //
    // extraInvariants — catalog: "Estimate Items":
    //   BACKEND_TO_GRID_FIELD intentionally excludes `catalog` because
    //   the backend field carries the internal key ("Custom") while the
    //   grid renders the i18n label. "Estimate Items" is the rendered
    //   value for items created via the Estimate Items panel (i18n key
    //   `estimateItemText` → "Estimate Items" in en-US.json; confirmed
    //   by HON-38253's inline assertion). Passed explicitly so the
    //   assertion is present without hard-coding any other column.
    //
    // extraInvariants — drawingId: sharedDrawingTakeoffEstimate.drawingName:
    //   SETUP_INVARIANT_EXPECTATIONS has drawingId → "No drawing" for
    //   non-drawing-bearing estimates (backend returns null → cell renders
    //   the literal "No drawing"). On a drawing-bearing estimate the cell
    //   renders the drawing's name instead, so we override the module-level
    //   invariant with the actual drawing name from the fixture.
    await auditTrail.verifyRowFromBackend(created, {
      timeout: 30_000,
      extraInvariants: {
        catalog: "Estimate Items",
        drawingId: sharedDrawingTakeoffEstimate.drawingName,
      },
      skipFields: ["netPrice", "priceTotal", "laborTotal", "discountMultiplier"],
    });

    // WBS stop-gap — probe which workBreakdown1…workBreakdown6 columns
    // the drawing-bearing estimate's grid actually rendered and assert
    // each is empty. This test never selects a WBS tag through the
    // takeoff panel, so any populated WBS cell is a regression.
    // 10 s timeout is sufficient because verifyRowFromBackend above has
    // already polled the grid to full row-equality.
    await auditTrail.expectWbsCellsEmpty(created, { timeout: 10_000 });
  });
});