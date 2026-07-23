/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: graphical Trade Service item takeoff on the shared drawing-bearing estimate
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";

/**
 * Catalog number for the Trade Service item taken off in this test.
 * TP7102 is a single-result count-based catalog item in the Topaz /
 * Trade Service provider (NA Electrical). Searching by catalog number
 * gives a deterministic single result row — same item as in
 * estimate-trade-service-item-takeoff.spec.ts (HON-38344). The
 * description is catalog-supplied; we do NOT know it in advance,
 * so the audit-trail scan keys on catalog, drawingId, count, and
 * length rather than description.
 *
 * Populated in `test.beforeAll` (not at module scope) so a missing/blank
 * `testData` key in the active environment JSON only fails THIS spec's
 * tests, rather than throwing while Playwright imports every matching spec
 * file during test discovery — which can abort collection for unrelated
 * spec files.
 */
let SEARCH_TERM: string;

test.describe("Graphical Trade Service Item Takeoff — Drawing-Bearing Estimate (UI)", () => {
  // 10-minute budget: drawing background load can take up to 60 s on
  // first entry; canvas annotation + commit + Two-Stage audit-trail
  // polling add another ~90 s worst-case. Remaining headroom covers
  // retried navigations, provider-dropdown settle, and catalog-search
  // network round-trips.
  test.setTimeout(600_000);

  test.beforeAll(async ({ envConfig }) => {
    SEARCH_TERM = envConfig.testData.tradeServiceCountCatalogNumber;
  });

  let createdLineItemId: string | undefined;
  let createdAnnotationGroupId: string | undefined;
  let sharedEstimateId: string | undefined;

  // Defensive reset at the start of each test — belt-and-braces so a
  // future test that throws before assigning cannot inherit a stale id.
  test.beforeEach(() => {
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    sharedEstimateId = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemId && sharedEstimateId) {
      try {
        await estimatesApi.deleteLineItems(
          sharedEstimateId,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
      } catch (error) {
        console.error(
          `[graphical-trade-service-takeoff] afterEach cleanup failed — ` +
            `deleteLineItems(${createdLineItemId}) from estimate ${sharedEstimateId}: ${
              error instanceof Error ? error.message : String(error)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    sharedEstimateId = undefined;
  });

  test("take off a count-based Trade Service item via canvas on the seeded drawing estimate and verify audit trail", async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so afterEach can still delete the
    // line item if the test throws during navigation.
    sharedEstimateId = sharedDrawingTakeoffEstimate.estimateId;
    const estimateId = sharedDrawingTakeoffEstimate.estimateId;

    // -------------------------------------------------------------------------
    // Step 1: Navigate to the drawing-bearing estimate.
    //
    // The sharedDrawingTakeoffEstimate fixture ensures the ids are set
    // (provisioned by drawing-seed.spec.ts). Drawing-bearing estimates
    // auto-route to /graphical-takeoff via the drawings resolver chain.
    // -------------------------------------------------------------------------
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedDrawingTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(
      sharedDrawingTakeoffEstimate.estimateName
    );

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Drawing-bearing estimates route directly to /graphical-takeoff.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
      timeout: 60_000,
    });

    // Capture a baseline row count so Two-Stage Polling Stage 1 can assert
    // a delta rather than assuming the audit trail starts empty (the shared
    // estimate may carry orphaned rows from prior runs).
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    // -------------------------------------------------------------------------
    // Step 2: Open Items (Library) tab and ensure the Trade Service provider.
    //
    // `ensureProvider` is idempotent: no-ops when the dropdown already shows
    // "Trade Service" (the regional default for NA Electrical), recovers when
    // a prior worker test left a different provider selected.
    // -------------------------------------------------------------------------
    const itemsTab = await estimatePage.openLibraryTab();
    await itemsTab.ensureProvider("Trade Service");

    // -------------------------------------------------------------------------
    // Step 3: Search by catalog number and select the first result.
    //
    // Searching TP7102 by catalog number returns a single deterministic row.
    // The item description is catalog-supplied and not known at test-write
    // time; the audit-trail verification below keys on structural row
    // characteristics instead of description.
    // -------------------------------------------------------------------------
    await itemsTab.search(SEARCH_TERM);
    await itemsTab.selectFirstResult();

    // -------------------------------------------------------------------------
    // Step 4: Click Takeoff — opens the Library Takeoff panel and activates
    // canvas annotation mode for the selected catalog item.
    //
    // In graphical mode the panel opens but count is NOT filled via the form —
    // canvas annotations determine the count. The return value (panel POM) is
    // intentionally discarded; the test drives the commit entirely through
    // the canvas right-click context menu below.
    // -------------------------------------------------------------------------
    await itemsTab.clickTakeoff();

    // Confirm we are still on the graphical surface (the drawings resolver
    // must not have redirected away).
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
      timeout: 60_000,
    });

    // -------------------------------------------------------------------------
    // Step 5: Annotate on the canvas and right-click commit.
    //
    // GraphicalTakeoffCanvasPage centralises the Fabric.js interaction
    // pattern shared by all graphical-takeoff specs. waitForCountTool() is
    // required here because the library path activates draw mode
    // asynchronously (queueMicrotask path) with no panel spinner to
    // implicitly cover the race — see GraphicalTakeoffCanvasPage JSDoc.
    // -------------------------------------------------------------------------
    const canvas = new GraphicalTakeoffCanvasPage(page);
    await canvas.waitForReady();
    await canvas.waitForCountTool();
    await canvas.placeCountAnnotations(2);

    // Register the orchestrator response listener BEFORE clicking Commit
    // (HON-38228 race-prevention pattern: the listener must be in place
    // before the click that triggers the POST so the response is never
    // missed even on a fast connection).
    const orchestratorResponse = page.waitForResponse(
      (resp) =>
        /\/takeofforchestrators\/takeofforchestrator\/component-line-items/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 90_000 }
    );

    await canvas.commitViaContextMenu();

    // Await the orchestrator 202 response.
    const orchResp = await orchestratorResponse;
    if (orchResp.status() !== 202 || !orchResp.ok()) {
      const body = await orchResp.text().catch(() => "<unreadable body>");
      throw new Error(
        `[graphical-trade-service-takeoff] component-line-items orchestrator returned ` +
          `${orchResp.status()} ${orchResp.statusText()} — ${body}`
      );
    }

    // Extract line item and annotation group IDs from the orchestrator
    // response body. The graphical component orchestrator typically returns
    // 202 with a body shaped like { id, annotationGroupId, ... }. Log the
    // full body for diagnostics; fall back to the audit trail API if fields
    // are absent (empty-body 202 is also valid per the orchestrator contract).
    let orchBody: Record<string, unknown> = {};
    try {
      orchBody = (await orchResp.json()) as Record<string, unknown>;
    } catch {
      // Empty or non-JSON 202 body — IDs not available inline.
    }
    console.log(
      `[graphical-trade-service-takeoff] Orchestrator response: ${JSON.stringify(orchBody)}`
    );
    const rawId =
      orchBody?.id ?? orchBody?.lineItemId ?? orchBody?.estimateLineItemId;
    if (typeof rawId === "string" && rawId) createdLineItemId = rawId;
    const rawAnnotationGroupId = orchBody?.annotationGroupId;
    if (typeof rawAnnotationGroupId === "string" && rawAnnotationGroupId) {
      createdAnnotationGroupId = rawAnnotationGroupId;
    }

    // -------------------------------------------------------------------------
    // Step 6: Audit trail — Two-Stage Polling.
    //
    // The component-line-items orchestrator is async (202): the audit-trail
    // row may not appear immediately after the HTTP response settles. The
    // Two-Stage pattern gives deterministic convergence:
    //
    //   Stage 1 — Poll until the grid gains at least one new row compared
    //             to the pre-commit baseline. This proves the saga landed
    //             WITHOUT assuming the shared estimate started empty.
    //
    //   Stage 2 — Scan rows backwards (newest-first: the audit trail is
    //             oldest-first in the DOM, so index rowCount-1 is the most
    //             recently added row) to find the row that belongs to THIS
    //             commit. Match criteria:
    //               • catalog = "Trade Service"
    //               • drawingId is set (not "No drawing") — confirms the
    //                 canvas annotation was linked
    //               • count = 2 (two left-clicks placed two annotations)
    //               • length ≈ 0 — the "normalize length to 0" contract:
    //                 count-based items have assemblyLength = 0 on the
    //                 backend; the grid renders it as an empty cell;
    //                 parseGridNumber("") normalises to 0.
    // -------------------------------------------------------------------------
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Stage 1: Row-count delta gate.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        {
          timeout: 60_000,
          message:
            `[graphical-trade-service-takeoff] Audit trail did not gain a new ` +
            `row within 60 s after canvas commit (baseline=${rowCountBefore}).`,
        }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Stage 2: Find the specific row for this commit.
    const findTargetRowIndex = async (): Promise<number> => {
      const normalize = AuditTrailGridPage.normalizeCellText;
      const catalogs = await auditTrail.grid
        .locator('[data-test-field="catalog"]')
        .allInnerTexts();
      const drawingIds = await auditTrail.grid
        .locator('[data-test-field="drawingId"]')
        .allInnerTexts();
      const counts = await auditTrail.grid
        .locator('[data-test-field="count"]')
        .allInnerTexts();
      const lengths = await auditTrail.grid
        .locator('[data-test-field="length"]')
        .allInnerTexts();

      // Include lengths.length in the guard so it cannot be read past its own
      // bounds — previously excluded, which allowed undefined → "" → 0 to
      // silently satisfy the length ≈ 0 criterion on short columns.
      const rowCount = Math.min(
        catalogs.length,
        drawingIds.length,
        counts.length,
        lengths.length
      );

      // Scan from the last row backwards so we always prefer the most
      // recently committed row. Orphaned rows from prior failed runs
      // (same catalog, same drawing) live at lower indices; the newest
      // row is at the highest index (audit trail is oldest-first).
      for (let i = rowCount - 1; i >= 0; i--) {
        const catalog = normalize(catalogs[i]);
        const drawingId = normalize(drawingIds[i]);
        const countRaw = counts[i] ?? "";
        const countNum =
          countRaw === "" ? 0 : Number(countRaw.replace(/,/g, ""));
        // length cell is empty for count-based items → normalises to 0.
        const lengthRaw = lengths[i] ?? "";
        const lengthNum =
          lengthRaw === "" ? 0 : Number(lengthRaw.replace(/,/g, ""));

        if (
          catalog === "Trade Service" &&
          drawingId !== "" &&
          drawingId !== "No drawing" &&
          Number.isFinite(countNum) &&
          countNum === 2 &&
          Number.isFinite(lengthNum) &&
          Math.abs(lengthNum) < 0.005
        ) {
          return i;
        }
      }
      return -1;
    };

    let targetRowIndex = -1;
    await expect
      .poll(
        async () => {
          targetRowIndex = await findTargetRowIndex();
          return targetRowIndex;
        },
        {
          timeout: 60_000,
          message:
            `[graphical-trade-service-takeoff] Could not find audit trail row ` +
            `matching catalog="Trade Service", drawingId set, count=2, ` +
            `length≈0 within 60 s after canvas commit.`,
        }
      )
      .toBeGreaterThanOrEqual(0);

    // Resolve line item id for cleanup if the orchestrator body carried no id.
    // The API returns rows newest-first; scan from index 0 to pick the most
    // recently committed matching row.
    if (!createdLineItemId) {
      console.log(
        `[graphical-trade-service-takeoff] Orchestrator returned no id — ` +
          `resolving from audit trail API...`
      );
      const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
      const normalize = AuditTrailGridPage.normalizeCellText;
      for (const item of auditItems as Record<string, unknown>[]) {
        const catalog =
          typeof item["catalog"] === "string"
            ? normalize(item["catalog"])
            : "";
        const drawingId =
          typeof item["drawingId"] === "string" ? item["drawingId"] : "";
        // The API may return the count under `quantity` (component items)
        // or `count`; check both.
        const resolvedCount =
          typeof item["count"] === "number"
            ? item["count"]
            : typeof item["quantity"] === "number"
            ? item["quantity"]
            : -1;
        if (
          catalog === "Trade Service" &&
          drawingId !== "" &&
          resolvedCount === 2 &&
          typeof item["id"] === "string" &&
          item["id"]
        ) {
          createdLineItemId = item["id"] as string;
          if (
            !createdAnnotationGroupId &&
            typeof item["annotationGroupId"] === "string" &&
            item["annotationGroupId"]
          ) {
            createdAnnotationGroupId = item["annotationGroupId"] as string;
          }
          console.log(
            `[graphical-trade-service-takeoff] Resolved id: "${createdLineItemId}" ` +
              `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}")`
          );
          break;
        }
      }
    }

    // Assert the drawingId cell shows the shared drawing name (not "No drawing"),
    // confirming the canvas annotation was linked to the line item.
    const drawingIdCells = auditTrail.grid.locator(
      '[data-test-field="drawingId"]'
    );
    await expect
      .poll(
        async () => {
          const texts = await drawingIdCells.allInnerTexts();
          return texts.some((t) =>
            t.includes(sharedDrawingTakeoffEstimate.drawingName)
          );
        },
        { timeout: 15_000 }
      )
      .toBe(true);
  });
});
