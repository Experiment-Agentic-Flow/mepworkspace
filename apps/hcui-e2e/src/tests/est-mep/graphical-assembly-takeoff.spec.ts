/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: HON-38494 — Drawing-backed assembly takeoff using the shared
//       drawing-bearing estimate provisioned by drawing-seed.spec.ts
//       (HON-38503).
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";
import { verifyRowAgainstApi } from "../../utils/audit-trail-assertions";

/**
 * The count-based Trimble Assembly to search and take off.
 * Must exist in the Topaz catalog for the user's region/industry
 * (NA Electrical on the stg tenant the seed runs against).
 */
const SEARCH_TERM = '30A 250/600V Non-Fusible Safety Switch NEMA 1';


test.describe("HON-38494 — Drawing-backed Assembly Takeoff", () => {
  // 10-minute budget: the graphical-takeoff route can take up to 60 s for
  // the drawing background to load on first entry (conversion artefacts
  // are large). Canvas annotation + commit + audit-trail poll add another
  // ~90 s worst-case. The remaining headroom covers retried navigations.
  test.setTimeout(600_000);

  let createdLineItemId: string | undefined;
  let createdAnnotationGroupId: string | undefined;
  let sharedEstimateId: string | undefined;

  test.beforeEach(() => {
    createdLineItemId = undefined;
    createdAnnotationGroupId = undefined;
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
          `[graphical-assembly-takeoff] afterEach cleanup failed — ` +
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

  test("take off a count-based assembly on the seeded drawing estimate and verify audit trail", async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    // The sharedDrawingTakeoffEstimate fixture automatically provisions
    // the drawing seed if environment IDs are missing (HON-38489 pattern).
    // By the time we reach here, the fixture has ensured the IDs are set.
    sharedEstimateId = sharedDrawingTakeoffEstimate.estimateId;
    const projectId = sharedDrawingTakeoffEstimate.projectId;
    const estimateId = sharedDrawingTakeoffEstimate.estimateId;

    // Resolve the estimate name so we can locate it in the all-estimates grid.
    const estimate = await estimatesApi.getEstimate(estimateId);
    const estimateName = estimate.name;

    // -------------------------------------------------------------------------
    // Step 1: Navigate to the seeded drawing-bearing estimate.
    //
    // Because this estimate already has a converted drawing with a non-NoScale
    // scaleId, the drawings resolver auto-selects the first digital drawing
    // and routes to `graphical-takeoff`. The URL should land on
    // /graphical-takeoff (or /drawings as an intermediate) within 60 s.
    // -------------------------------------------------------------------------
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(estimateName);
    await allEstimatesPage.goToEstimate(estimateName);

    // The estimate has a drawing → the resolver chain routes to graphical-takeoff.
    // Wait for the URL to confirm we landed on the graphical surface.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, { timeout: 60_000 });

    // -------------------------------------------------------------------------
    // Step 2–4: Open Assemblies tab → ensure Trimble Assemblies → search → select.
    // -------------------------------------------------------------------------
    const estimatePage = new EstimatePage(page);

    // Wait for the estimate page to be fully initialised (NgRx store
    // populated, sidebar tabs visible) before opening any tabs. The
    // graphical-takeoff route resolves synchronously to the canvas but
    // the Angular store initialisation is async; opening a tab before
    // the store settles can cause the tab's content (e.g. assembly
    // search) to load in a degraded state, leading to a silent failure
    // on the commit action. Mirrors the pattern in
    // graphical-estimate-item-takeoff.spec.ts which calls this
    // consistently and passes.
    await estimatePage.waitForReady();

    // Shared seeded estimate can already contain audit-trail history from
    // prior runs. Capture a baseline row count so post-commit verification
    // can assert a delta instead of assuming uniqueness by description.
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    const assembliesTab = await estimatePage.openAssembliesTab();
    await assembliesTab.ensureTrimbleAssembliesProvider();
    await assembliesTab.search(SEARCH_TERM);
    await assembliesTab.selectFirstResult();

    // -------------------------------------------------------------------------
    // Step 5: Click Takeoff. This opens the assembly takeoff panel AND triggers
    // the canvas to enter "Draw new" annotation mode for graphical-takeoff.
    // -------------------------------------------------------------------------
    await assembliesTab.clickTakeoff();

    // Confirm we're still on the graphical-takeoff surface.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, { timeout: 60_000 });

    // -------------------------------------------------------------------------
    // Step 6: Annotate on the canvas and commit via the shared POM.
    //
    // GraphicalTakeoffCanvasPage centralises the Fabric.js interaction pattern
    // (waitForReady, viewport-clamped placeCountAnnotations, commitViaContextMenu)
    // shared by all graphical-takeoff specs.
    //
    // waitForCountTool() is intentionally skipped — clickTakeoff() above calls
    // AssemblyTakeoffPanelPage.expectVisible(), which waits for the assembly
    // panel spinner to hide (a multi-second content-details network round-trip).
    // By the time that settles, setCanvasTool(manualCountTakeoff) has long
    // propagated. See GraphicalTakeoffCanvasPage.waitForCountTool() JSDoc for
    // the full rationale. Library/Trade Service specs DO call waitForCountTool()
    // because their panel has no equivalent spinner.
    // -------------------------------------------------------------------------
    const canvas = new GraphicalTakeoffCanvasPage(page);
    await canvas.waitForReady();
    await canvas.placeCountAnnotations(2);
    // The graphical assembly saga is fully async — the orchestrator POST body
    // is always {} (no inline IDs). Line item and annotation group IDs are
    // resolved exclusively via the audit-trail API poll below, so intercepting
    // the orchestrator response adds no value and was the source of the
    // TimeoutError. Verification is done directly against the audit trail.
    await canvas.commitViaContextMenu();
    console.log(
      `[graphical-assembly-takeoff] Commit clicked; waiting for audit-trail row.`
    );

    // -------------------------------------------------------------------------
    // Step 6b: Audit trail — parent row + child row verification.
    //
    // The orchestrator is async (202). The graphical takeoff differs from the
    // sync assembly POST in that no full IEstimateLineItem is returned inline.
    // Parent fields are asserted from known interaction values (origin, count,
    // catalog, drawingId). Children are verified dynamically against the
    // expansion GET response — same pattern as HON-38420
    // (TrimbleAssembliesDrilldownTakeoff.spec.ts).
    // -------------------------------------------------------------------------
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate — poll until the parent row appears (saga is async).
    // The orchestrator processes asynchronously; allow up to 120 s for the row
    // to materialise (previously gated by the orchestrator waitForResponse).
    await expect
      .poll(
        async () => auditTrail.rowByDescription(SEARCH_TERM).count(),
        {
          timeout: 120_000,
          message:
            `[graphical-assembly-takeoff] Audit trail parent row for ` +
            `"${SEARCH_TERM}" never appeared within 120 s after graphical commit.`,
        }
      )
      .toBeGreaterThan(0);

    // Resolve the parent row by full row-signal match (NOT first description
    // match). Shared seeded estimates can have multiple rows with the same
    // description from prior runs, and getCellValuesForRow()/expandRowByDescription()
    // are first-match by description. We therefore lock onto the row that has
    // all expected parent characteristics for THIS graphical commit.
    const findParentRowIndex = async (): Promise<number> => {
      const normalize = AuditTrailGridPage.normalizeCellText;
      const descriptions = await auditTrail.itemDescriptionCells.allInnerTexts();
      const origins = await auditTrail.grid
        .locator('[data-test-field="origin"]')
        .allInnerTexts();
      const catalogs = await auditTrail.grid
        .locator('[data-test-field="catalog"]')
        .allInnerTexts();
      const counts = await auditTrail.grid
        .locator('[data-test-field="count"]')
        .allInnerTexts();
      const drawingIds = await auditTrail.grid
        .locator('[data-test-field="drawingId"]')
        .allInnerTexts();

      const rowCount = Math.min(
        descriptions.length,
        origins.length,
        catalogs.length,
        counts.length,
        drawingIds.length
      );
      // Scan from the LAST row backwards so we always prefer the most recently
      // committed row. On a shared estimate with orphaned rows from previous
      // failed runs, the newest row is at the highest index (audit trail is
      // oldest-first). Picking the oldest matching row would target a row whose
      // DevExtreme detail DataSource is already cached in-memory, causing the
      // expansion GET to be skipped.
      for (let i = rowCount - 1; i >= 0; i--) {
        const description = normalize(descriptions[i]);
        const catalog = normalize(catalogs[i]);
        const drawingId = normalize(drawingIds[i]);
        const count = counts[i] === "" ? 0 : Number(counts[i].replace(/,/g, ""));

        if (
          description === normalize(SEARCH_TERM) &&
          catalog === "Trimble Assemblies" &&
          Number.isFinite(count) &&
          count === 2 &&
          drawingId !== "No drawing"
        ) {
          return i;
        }
      }
      return -1;
    };

    // Row-count delta — proves this run added a new event row even when
    // older rows with the same description exist in the shared estimate.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Parent row assertions and selection: wait until at least one row
    // satisfies all expected characteristics, then keep that index for
    // child-row expansion.
    let parentRowIndex = -1;
    await expect
      .poll(
        async () => {
          parentRowIndex = await findParentRowIndex();
          return parentRowIndex;
        },
        { timeout: 60_000 }
      )
      .toBeGreaterThanOrEqual(0);
    expect(
      parentRowIndex,
      `[graphical-assembly-takeoff] Could not find a row matching ` +
        `description="${SEARCH_TERM}", catalog="Trimble Assemblies", ` +
        `count=2, drawingId!="No drawing".`
    ).toBeGreaterThanOrEqual(0);

    // -------------------------------------------------------------------------
    // Child-row verification (assembly detail expansion).
    //
    // We use page.evaluate() to read the DevExtreme grid's row key at the
    // target index directly from JavaScript, avoiding both the waitForResponse
    // race and the DevExtreme master-detail cache problem. DevExtreme grids
    // expose `getKeyByRowIndex(index)` on the component instance accessible
    // via `DevExpress.ui.dxDataGrid.getInstance(element)`.
    //
    // The DevExtreme key for audit trail rows is the line item `id` (the
    // DataSource was configured with `key: 'id'` in the product code — see
    // `estimate-line-item.service.ts`).
    // -------------------------------------------------------------------------
    const targetCell = auditTrail.itemDescriptionCells.nth(parentRowIndex);
    const parentRow = targetCell.locator(
      "xpath=ancestor::tr[contains(@class, 'dx-data-row')][1]"
    );
    const expandCell = parentRow.locator(".dx-command-expand");
    await expect(expandCell).toBeVisible({ timeout: 5_000 });

    // Read the DevExtreme row key (= line item id) at parentRowIndex via JS.
    // This is independent of network calls and DevExtreme's detail cache.
    if (!createdLineItemId) {
      // window.DevExpress may not be a global in Angular's bundled app.
      // Fall back to fetching the audit trail via API and finding the newest
      // matching row by description + drawing id combination.
      console.log(
        `[graphical-assembly-takeoff] Orchestrator returned no id — ` +
          `resolving line item id from audit trail API...`
      );
      const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
      console.log(
        `[graphical-assembly-takeoff] Audit trail API returned ${auditItems.length} rows. ` +
          `Last 3 rows: ${JSON.stringify(auditItems.slice(-3), null, 0)}`
      );
      const normalize = AuditTrailGridPage.normalizeCellText;
      // The API returns rows newest-first. Scan from index 0 to pick the most
      // recently committed row matching SEARCH_TERM with a non-empty drawingId.
      // NOTE: `catalog` in the API is "Assemblies" (the UI maps it to
      // "Trimble Assemblies" in the grid column template). `assemblyCount`
      // holds the count (not a `count` field).
      for (let i = 0; i < auditItems.length; i++) {
        const item = auditItems[i] as Record<string, unknown>;
        const desc = typeof item.itemDescription === "string" ? normalize(item.itemDescription) : "";
        const drawingId = typeof item.drawingId === "string" ? item.drawingId : "";
        const assemblyCount = typeof item.assemblyCount === "number" ? item.assemblyCount : -1;
        if (
          desc === normalize(SEARCH_TERM) &&
          assemblyCount === 2 &&
          drawingId !== "" &&
          typeof item.id === "string" &&
          item.id
        ) {
          createdLineItemId = item.id;
          // Also capture annotationGroupId if not already set.
          if (!createdAnnotationGroupId && typeof item.annotationGroupId === "string" && item.annotationGroupId) {
            createdAnnotationGroupId = item.annotationGroupId;
          }
          console.log(
            `[graphical-assembly-takeoff] Resolved line item id from audit trail API: "${createdLineItemId}" ` +
              `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}")`
          );
          break;
        }
      }
    }

    // Expand the row to show the assembly detail grid in the DOM (UI assertion).
    await expandCell.click();
    await expect(auditTrail.assemblyDetailGrid).toBeVisible({ timeout: 15_000 });
    await expect(auditTrail.assemblyDetailRows).not.toHaveCount(0, { timeout: 30_000 });

    if (!createdLineItemId) {
      throw new Error(
        `[graphical-assembly-takeoff] Cannot determine assemblyLineItemId — ` +
          `orchestrator POST returned no id and the DevExtreme grid key lookup failed. ` +
          `Cannot proceed with child-row API verification.`
      );
    }

    console.log(
      `[graphical-assembly-takeoff] Fetching assembly contents via API ` +
        `for assemblyLineItemId="${createdLineItemId}"...`
    );
    const expansionChildren = (await estimatesApi.getAssemblyContents(estimateId, createdLineItemId)) as readonly {
      readonly id?: unknown;
      readonly itemDescription?: unknown;
      readonly catalogNumber?: unknown;
      readonly sizeString?: unknown;
      readonly manufacturer?: unknown;
      readonly measureType?: unknown;
      readonly quantity?: unknown;
    }[];

    expect(
      Array.isArray(expansionChildren),
      `[graphical-assembly-takeoff] Expansion GET response was not an array. ` +
        `Body: ${JSON.stringify(expansionChildren).slice(0, 2000)}`
    ).toBe(true);

    expect(
      expansionChildren.length,
      `[graphical-assembly-takeoff] Expansion GET returned zero children — ` +
        `every Trimble assembly in the catalog has at least one component.`
    ).toBeGreaterThan(0);

    // `length` / `count` in the detail grid are derived from measureType +
    // quantity by the column definition — not direct top-level API fields.
    // Mirrors TrimbleAssembliesDrilldownTakeoff.spec.ts.
    const lengthCountDerivations: Record<
      string,
      (api: Record<string, unknown>) => unknown
    > = {
      length: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "length" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
      count: (api) => {
        const m =
          typeof api.measureType === "string"
            ? api.measureType.toLowerCase()
            : "";
        return m === "count" && typeof api.quantity === "number"
          ? api.quantity
          : null;
      },
    };

    const detailSkipFields = new Set(["catalog", "priceOrigin", "drawingId"]);
    const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

    // Positional cardinality — DOM rows must match API expansion count.
    expect(
      detailSnapshot.length,
      `[graphical-assembly-takeoff] Cardinality mismatch — expansion GET returned ` +
        `${expansionChildren.length} children but the detail grid rendered ` +
        `${detailSnapshot.length} rows.`
    ).toBe(expansionChildren.length);

    // Per-child dynamic verification — positional (not by description) to
    // handle assemblies with duplicate-description components correctly.
    for (let i = 0; i < expansionChildren.length; i++) {
      const child = expansionChildren[i];
      const domRow = detailSnapshot[i];
      const childDescription =
        typeof child.itemDescription === "string" ? child.itemDescription : "";
      expect(
        childDescription,
        `[graphical-assembly-takeoff] Expansion GET item at index ${i} is missing ` +
          `an itemDescription. id=${JSON.stringify(child.id)}`
      ).toBeTruthy();

      // Positional sanity: description at API index i must match grid row i.
      const expectedDescription =
        AuditTrailGridPage.normalizeCellText(childDescription);
      expect(
        domRow.itemDescription,
        `[graphical-assembly-takeoff:child[${i}]] Positional description mismatch — ` +
          `grid row ${i} renders "${domRow.itemDescription}" but API child ${i} has ` +
          `"${expectedDescription}". Sort-order drift between API and grid.`
      ).toBe(expectedDescription);

      await verifyRowAgainstApi({
        auditTrail,
        apiRecord: child as unknown as Record<string, unknown>,
        scope: "detail",
        rowIdentifierValue: childDescription,
        preSnapshotCells: domRow.cells,
        skipFields: detailSkipFields,
        derivedFields: lengthCountDerivations,
        contextLabel: `graphical-assembly-takeoff:child[index=${i},id=${
          typeof child.id === "string" ? child.id : "?"
        }]`,
      });
    }

    // -------------------------------------------------------------------------
    // Step 7: Delete the line item via API (cleanup).
    // -------------------------------------------------------------------------
    if (createdLineItemId) {
      await estimatesApi.deleteLineItems(
        estimateId,
        [createdLineItemId],
        createdAnnotationGroupId ? [createdAnnotationGroupId] : []
      );

      // Clear so afterEach doesn't double-delete.
      createdLineItemId = undefined;
      createdAnnotationGroupId = undefined;
    }
  });
});
