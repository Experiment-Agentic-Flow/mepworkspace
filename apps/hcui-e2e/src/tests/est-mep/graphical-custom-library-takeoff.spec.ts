/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: graphical Custom Library (count-based) item takeoff on the shared
//       drawing-bearing estimate provisioned by drawing-seed.spec.ts
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";

/**
 * Scans the audit-trail grid backwards (newest-first) for a row that
 * matches a count-based Custom Library canvas annotation:
 *   - catalog == "Custom Library"
 *   - itemDescription == expectedItemDescription (run-scoped; prevents stale-row collisions)
 *   - drawingId is non-empty and not "No drawing"
 *   - count == 2
 *   - length ≈ 0 (count-based items; assemblyLength == 0 on backend)
 *
 * `expectedItemDescription` must be passed so the finder targets only the
 * row created by the current run. Without it, residual rows from prior runs
 * (same catalog, same drawingId, same count) satisfy all criteria and cause
 * the scan to match stale data.
 *
 * Returns the matched row index, or -1 if not found.
 * Extracted at module scope to keep test-body nesting depth ≤ 4.
 */
async function findTargetRowIndex(
  auditTrail: AuditTrailGridPage,
  expectedItemDescription: string
): Promise<number> {
  const normalize = AuditTrailGridPage.normalizeCellText;
  const catalogs = await auditTrail.grid
    .locator('[data-test-field="catalog"]')
    .allInnerTexts();
  const itemDescriptions = await auditTrail.grid
    .locator('[data-test-field="itemDescription"]')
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

  // Include all five arrays in the guard so no column can be read past its
  // own bounds (lengths was previously excluded, allowing undefined → "" → 0
  // to silently satisfy the length ≈ 0 criterion).
  const rowCount = Math.min(
    catalogs.length,
    itemDescriptions.length,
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
    const itemDescription = normalize(itemDescriptions[i]);
    const drawingId = normalize(drawingIds[i]);
    const countRaw = counts[i] ?? "";
    const countNum = countRaw === "" ? 0 : Number(countRaw.replace(/,/g, ""));
    const lengthRaw = lengths[i] ?? "";
    const lengthNum = lengthRaw === "" ? 0 : Number(lengthRaw.replace(/,/g, ""));

    if (
      catalog === "Custom Library" &&
      itemDescription === expectedItemDescription &&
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
}

test.describe("Graphical Custom Library Count-Based Takeoff — Drawing-Bearing Estimate (UI)", () => {
  // 10-minute budget: drawing background load can take up to 60 s on first
  // entry; canvas annotation + commit + Two-Stage audit-trail polling add
  // another ~90 s worst-case. The remaining headroom covers API setup /
  // residual cleanup, provider-dropdown settle, and catalog-search
  // round-trips.
  test.setTimeout(600_000);

  /** Captured from the orchestrator response (or resolved via API) so afterEach can delete the line item. */
  let createdLineItemId: string | undefined;
  /** Captured alongside createdLineItemId for the graphical deleteLineItems call. */
  let createdAnnotationGroupId: string | undefined;
  /** Cached for afterEach cleanup so it survives a mid-test throw. */
  let sharedEstimateId: string | undefined;
  /** The Custom Library list id created in Step 1 — deleted in afterEach. */
  let createdCustomLibraryListId: string | undefined;

  // Defensive reset at the start of each test — belt-and-braces so a
  // future test that throws before assigning cannot inherit a stale id.
  test.beforeEach(() => {
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    sharedEstimateId = undefined;
    createdCustomLibraryListId = undefined;
  });

  test.afterEach(async ({ estimatesApi, customLibrariesApi }) => {
    // Step 9: Delete the estimate line item via API.
    // Wrapped independently so a deletion failure does not skip the
    // Custom Library cleanup below.
    if (createdLineItemId && sharedEstimateId) {
      try {
        await estimatesApi.deleteLineItems(
          sharedEstimateId,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
      } catch (error) {
        console.error(
          `[graphical-custom-library-takeoff] afterEach cleanup failed — ` +
            `deleteLineItems(${createdLineItemId}) from estimate ${sharedEstimateId}: ${
              error instanceof Error ? error.message : String(error)
            }`
        );
      }
    }

    // Step 10: Delete the Custom Library list via API.
    // DELETE on the list cascades to its items so a separate item
    // deletion is not required.
    if (createdCustomLibraryListId) {
      try {
        await customLibrariesApi.deleteList(createdCustomLibraryListId);
      } catch (error) {
        console.error(
          `[graphical-custom-library-takeoff] afterEach cleanup failed — ` +
            `deleteList(${createdCustomLibraryListId}): ${
              error instanceof Error ? error.message : String(error)
            }`
        );
      }
    }

    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
    sharedEstimateId = undefined;
    createdCustomLibraryListId = undefined;
  });

  test("take off a count-based Custom Library item via canvas on the seeded drawing estimate and verify audit trail", async ({
    page,
    envConfig,
    estimatesApi,
    customLibrariesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so afterEach can still delete resources
    // if the test throws during navigation.
    sharedEstimateId = sharedDrawingTakeoffEstimate.estimateId;
    const estimateId = sharedDrawingTakeoffEstimate.estimateId;

    // -------------------------------------------------------------------------
    // Step 1: Create a count-based Custom Library via API.
    //
    // Step 1a — Residual cleanup: delete every Custom Library list whose
    // description starts with "E2E-CustomLibrary-". The prefix guard inside
    // `deleteResidualLists` rejects accidental empty / single-char passes so
    // a typo cannot wipe every list the user owns.
    // -------------------------------------------------------------------------
    await customLibrariesApi.deleteResidualLists("E2E-CustomLibrary-");

    // Step 1b — Provision a fresh list + single count-based item, both named
    // `customLibraryName`. Using the same name for list and item lets the
    // Items-tab search step type one string and yield a single, unambiguous
    // result row.
    const runId = generateRunId();
    const customLibraryName = `E2E-CustomLibrary-${runId}`;
    const catalogNumber = `CL-CAT-${runId}`;
    const sizeString = envConfig.testData.customLibrarySizeString;
    const unitPrice = 25.5;
    const discountMultiplier = 1;
    const priceQuantity = 1;
    const netPrice = (unitPrice * discountMultiplier) / priceQuantity;
    const laborHours = 0.5;

    const { list, item } =
      await customLibrariesApi.createCountBasedCustomLibrary(
        customLibraryName,
        {
          catalogNumber,
          size: sizeString,
          unitPrice,
          netPrice,
          laborHours,
        }
      );

    expect(
      list.id,
      `Custom Library list creation must return a non-empty id. ` +
        `Response: ${JSON.stringify(list)}`
    ).toBeTruthy();
    expect(
      item.id,
      `Custom Library item creation must return a non-empty id. ` +
        `Response: ${JSON.stringify(item)}`
    ).toBeTruthy();
    // Assign AFTER truthy check so afterEach only attempts DELETE when the
    // POST actually returned an id.
    createdCustomLibraryListId = list.id;

    // -------------------------------------------------------------------------
    // Step 2: The drawing-bearing estimate is provided by the worker-scoped
    // `sharedDrawingTakeoffEstimate` fixture (provisioned once per environment
    // by drawing-seed.spec.ts). Nothing to do here beyond the already-assigned
    // `sharedEstimateId` above.
    // -------------------------------------------------------------------------

    // -------------------------------------------------------------------------
    // Step 3: Navigate to the drawing-bearing estimate and open the Items tab.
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
    // Step 4: Select 'Custom Library' from the provider dropdown.
    // -------------------------------------------------------------------------
    const itemsTab = await estimatePage.openLibraryTab();
    await itemsTab.ensureProvider("Custom Library");

    // -------------------------------------------------------------------------
    // Step 5: Enter the created Custom Library name and click 'Search'.
    // -------------------------------------------------------------------------
    await itemsTab.search(customLibraryName);

    // -------------------------------------------------------------------------
    // Step 6: Click the first result row and click 'Takeoff'.
    // -------------------------------------------------------------------------
    await itemsTab.selectFirstResult();

    // Register the orchestrator response listener BEFORE clicking Takeoff so
    // the listener is in place before the canvas commit fires the POST
    // (HON-38228 race-prevention pattern — the listener must be installed
    // before any click that could trigger the request).
    const orchestratorResponse = page.waitForResponse(
      (resp) =>
        /\/takeofforchestrators\/takeofforchestrator\/component-line-items/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 90_000 }
    );

    const takeoffPanel = await itemsTab.clickTakeoff();

    // Confirm we are still on the graphical surface — the drawings resolver
    // must not have redirected away.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
      timeout: 60_000,
    });

    // -------------------------------------------------------------------------
    // Step 7: Select 'Count Based' from the measure-type dropdown, annotate
    // the Count quantity on the canvas, then Commit.
    //
    // The Library Takeoff Panel opens alongside the canvas when clicking
    // Takeoff on a drawing-bearing estimate. Ensure the measure-type dropdown
    // is on "Count Based" (the default for count-based catalog items; this
    // call is idempotent and recovers if a prior session altered the value).
    // Then place count-circle annotations on the canvas and commit via the
    // DevExtreme right-click context menu — count is driven by the number
    // of canvas annotations, NOT by the panel's count input.
    // -------------------------------------------------------------------------
    await takeoffPanel.ensureCountBasedMeasure();

    // Wait for the canvas container and the drawing background to finish
    // loading before attempting annotations. The toolbar loses
    // `.toolbar-disabled` only after the drawing background resolves.
    const canvas = new GraphicalTakeoffCanvasPage(page);
    await canvas.waitForReady();
    await canvas.waitForCountTool();
    await canvas.placeCountAnnotations(2);
    await canvas.commitViaContextMenu();

    // Await the orchestrator 202 response.
    const orchResp = await orchestratorResponse;
    if (orchResp.status() !== 202 || !orchResp.ok()) {
      const body = await orchResp.text().catch(() => "<unreadable body>");
      throw new Error(
        `[graphical-custom-library-takeoff] component-line-items orchestrator returned ` +
          `${orchResp.status()} ${orchResp.statusText()} — ${body}`
      );
    }

    // Extract line item and annotation group IDs from the orchestrator
    // response body. Log the full body for diagnostics; fall back to the
    // audit trail API if fields are absent (empty-body 202 is also valid
    // per the orchestrator contract).
    let orchBody: Record<string, unknown> = {};
    try {
      orchBody = (await orchResp.json()) as Record<string, unknown>;
    } catch {
      // Empty or non-JSON 202 body — IDs not available inline.
    }
    console.log(
      `[graphical-custom-library-takeoff] Orchestrator response: ${JSON.stringify(orchBody)}`
    );
    const rawId =
      orchBody?.id ?? orchBody?.lineItemId ?? orchBody?.estimateLineItemId;
    if (typeof rawId === "string" && rawId) createdLineItemId = rawId;
    const rawAnnotationGroupId = orchBody?.annotationGroupId;
    if (typeof rawAnnotationGroupId === "string" && rawAnnotationGroupId) {
      createdAnnotationGroupId = rawAnnotationGroupId;
    }

    // -------------------------------------------------------------------------
    // Step 8: Verify that the audit trail grid has been updated with all
    // the details.
    //
    // Two-Stage Polling:
    //   Stage 1 — Poll until the grid gains at least one new row compared to
    //             the pre-commit baseline. Proves the saga landed WITHOUT
    //             assuming the shared estimate started empty.
    //   Stage 2 — Scan rows backwards (newest-first) to find the row that
    //             belongs to THIS commit. Match criteria:
    //               • catalog = "Custom Library" (UI-rendered value)
    //               • drawingId is set (not "No drawing") — confirms the
    //                 canvas annotation was linked
    //               • count = 2 (two left-clicks placed two annotations)
    //               • length ≈ 0 — count-based items have assemblyLength = 0
    //                 on the backend; the grid renders it as an empty cell;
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
            `[graphical-custom-library-takeoff] Audit trail did not gain a new ` +
            `row within 60 s after canvas commit (baseline=${rowCountBefore}).`,
        }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Stage 2: Find the specific row for this commit.
    let targetRowIndex = -1;
    await expect
      .poll(
        async () => {
          targetRowIndex = await findTargetRowIndex(auditTrail, customLibraryName);
          return targetRowIndex;
        },
        {
          timeout: 60_000,
          message:
            `[graphical-custom-library-takeoff] Could not find audit trail row ` +
            `matching catalog="Custom Library", drawingId set, count=2, ` +
            `length≈0 within 60 s after canvas commit.`,
        }
      )
      .toBeGreaterThanOrEqual(0);

    // Resolve line item id for cleanup if the orchestrator body carried no id.
    // The API list is newest-first — scan forwards from index 0 to reach the
    // most recently committed row first. (The UI grid in findTargetRowIndex is
    // oldest-first, so that scan runs backwards; these two directions are
    // intentionally opposite.)
    // TODO(coverage-gap): this fallback is never exercised on the happy path
    // because the orchestrator 202 body consistently carries `id`. To validate
    // the fallback, a future test should mock an empty-body 202 response and
    // assert that the audit-trail API scan still populates `createdLineItemId`.
    if (!createdLineItemId) {
      console.log(
        `[graphical-custom-library-takeoff] Orchestrator returned no id — ` +
          `resolving from audit trail API...`
      );
      const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
      const normalize = AuditTrailGridPage.normalizeCellText;
      for (const auditItem of auditItems as Record<string, unknown>[]) {
        const catalog =
          typeof auditItem["catalog"] === "string"
            ? normalize(auditItem["catalog"])
            : "";
        const drawingId =
          typeof auditItem["drawingId"] === "string"
            ? auditItem["drawingId"]
            : "";
        // The API may return count under `count` or `quantity`; check both.
        const resolvedCount =
          typeof auditItem["count"] === "number"
            ? auditItem["count"]
            : typeof auditItem["quantity"] === "number"
            ? auditItem["quantity"]
            : -1;
        // The API stores the raw catalog key; "ItemLibrary" maps to the
        // UI-rendered "Custom Library". Accept both forms here.
        const isCustomLibrary =
          catalog === "Custom Library" || catalog === "ItemLibrary";
        if (
          isCustomLibrary &&
          drawingId !== "" &&
          resolvedCount === 2 &&
          typeof auditItem["id"] === "string" &&
          auditItem["id"]
        ) {
          createdLineItemId = auditItem["id"] as string;
          if (
            !createdAnnotationGroupId &&
            typeof auditItem["annotationGroupId"] === "string" &&
            auditItem["annotationGroupId"]
          ) {
            createdAnnotationGroupId = auditItem["annotationGroupId"] as string;
          }
          console.log(
            `[graphical-custom-library-takeoff] Resolved id: "${createdLineItemId}" ` +
              `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}")`
          );
          break;
        }
      }
    }

    // Assert the drawingId cell shows the shared drawing name (not "No
    // drawing"), confirming the canvas annotation was linked to the line item.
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
