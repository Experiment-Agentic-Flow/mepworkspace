/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-assemblies-drilldown-takeoff.md
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";
import {
  normalizeCellText,
  verifyAssemblyDetailChildren,
} from "../../utils/audit-trail-assertions";
import { CELL_DISPLAY_VALUE_TIMEOUT_MS } from "../../utils/timeouts";


/**
 * HON-38514 — Graphical Assembly Takeoff via Drilldown Selection.
 *
 * Combines the structural catalog drilldown navigation from HON-38420
 * (`trimble-assemblies-drilldown-takeoff.spec.ts`) with the canvas-based
 * annotation commit path from HON-38494 (`graphical-assembly-takeoff.spec.ts`).
 *
 * Differentiator from HON-38420
 *   HON-38420 types quantities into the assembly side-panel form (manual
 *   takeoff) and commits via `panel.clickCommit()`, which fires the
 *   synchronous `POST /estimatelineitem/v1/{estimateId}/assemblies/create`
 *   and returns the full line-item payload inline. This spec places canvas
 *   count-circle annotations on the drawing surface and commits via a
 *   right-click context menu, firing the async orchestrator at
 *   `POST …/takeofforchestrators/takeofforchestrator/assembly-line-item`
 *   (202 Accepted — empty body). Line item IDs are resolved via
 *   `estimatesApi.getAuditTrailItems()` after the audit-trail row appears.
 *
 * Differentiator from HON-38494
 *   HON-38494 uses a hardcoded `SEARCH_TERM` and the `search()` method.
 *   This spec walks the `<dx-tree-list>` category drilldown via
 *   `drillToFirstLeaf()` — the assembly under test is therefore
 *   catalog-discovered at runtime. The assembly description is read from
 *   the results grid first row BEFORE clicking Takeoff and used as the
 *   audit-trail row-lookup key.
 *
 * Drilldown walker contract
 *   `AssembliesTabPage.drillToFirstLeaf()` walks the drilldown tree along
 *   the "always first child to first leaf" path. The leaf click populates
 *   the results grid via the shared `pagedSearch$` effect.
 *
 * Audit-trail verification pattern
 *   - Parent row: verified via a backward scan (`findParentRowIndex`) that
 *     checks description, catalog="Trimble Assemblies", count=seedCount,
 *     and drawingId≠"No drawing". An additional poll confirms the drawingId
 *     cell renders the shared drawing's display name.
 *   - Child rows: verified dynamically against
 *     `estimatesApi.getAssemblyContents(estimateId, parentLineItemId)` via
 *     `verifyRowAgainstApi` with positional pairing — matching
 *     HON-38420's detail-grid verification pattern exactly.
 *
 * UI steps:
 *   1.  Provision drawing-bearing estimate via `sharedDrawingTakeoffEstimate`.
 *   2.  Double-click the estimate row → routes to `/graphical-takeoff`.
 *   3.  Open Assemblies tab; ensure Trimble Assemblies provider.
 *   4.  Walk drilldown tree to first leaf (`drillToFirstLeaf()`).
 *   5.  Read discovered assembly description from first result row.
 *   6.  Select first result → click Takeoff.
 *   6a. Verify canvas annotation mode is active; place `seedCount` count
 *       annotations via `canvas.placeCountAnnotations(seedCount)`.
 *   6b. Right-click canvas → commit via context menu
 *       (`canvas.commitViaContextMenu()`).
 *   6c. Open Audit Trail tab; verify parent row and all child rows.
 *   7.  Delete the parent line item + annotation group via
 *       `estimatesApi.deleteLineItems` on the happy path.
 */
test.describe("HON-38514 — Graphical Assemblies Drilldown Takeoff (UI)", () => {
  // 7.5-minute budget: the graphical-takeoff surface can take up to 60 s for
  // the drawing background to load on first entry. This spec is heavier than
  // HON-38420 (drilldown only) because it adds the full canvas annotation and
  // async orchestrator saga on top of the drilldown walker. HON-38494 (canvas
  // only, no drilldown) uses 600 000 ms; 450 000 ms sits between the two and
  // provides ~270 s of headroom over the ~180 s empirical worst-case.
  test.setTimeout(450_000);

  /**
   * Id of the parent assembly line item created by the orchestrator commit.
   * Resolved via `estimatesApi.getAuditTrailItems()` after the audit-trail
   * row materialises (the orchestrator POST is 202 with an empty body).
   * Used by both the happy-path explicit delete and the `afterEach` safety
   * net.
   */
  let createdLineItemId: string | undefined;

  /**
   * Annotation group id linked to the canvas annotation run. Required by
   * `estimatesApi.deleteLineItems` so the orchestrator's cleanup saga can
   * atomically remove both the line item and its canvas annotations.
   */
  let createdAnnotationGroupId: string | undefined;

  /**
   * Estimate id cached before any side-effecting step so `afterEach` can
   * still target the correct estimate even when the test throws during
   * navigation.
   */
  let sharedEstimateId: string | undefined;

  // Defensive reset — belt-and-braces so a future test that throws before
  // assigning these vars cannot inherit a stale id set from the previous
  // run in the same worker.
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
        // Log loudly but do not rethrow — a stale line item must not mask the
        // real test failure. `console.error` rather than `console.warn` so CI
        // dashboards surface this. Same convention as HON-38494 / HON-38503.
        console.error(
          `[GraphicalAssembliesDrilldownTakeoff] afterEach cleanup failed — ` +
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

  test(
    "walk the drilldown tree to the first leaf, take off the discovered assembly via canvas annotation, and verify the audit-trail parent and child rows",
    async ({
      page,
      estimatesApi,
      sharedDrawingTakeoffEstimate,
    }) => {
      // ── Capture estimate id BEFORE any side-effecting step ────────────────
      // If the test throws during navigation, `afterEach` can still delete any
      // line items the worker created against this estimate.
      sharedEstimateId = sharedDrawingTakeoffEstimate.estimateId;
      const estimateId = sharedDrawingTakeoffEstimate.estimateId;

      // Number of canvas left-clicks — each click produces one count annotation.
      // 2 is the smallest value that exercises the multi-annotation path without
      // inflating the annotation-placement time on slow CI agents.
      const seedCount = 2;

      // ── Step 2: Navigate to the drawing-bearing estimate ──────────────────
      const allEstimatesPage = new AllEstimatesPage(page);
      await allEstimatesPage.goto();
      await allEstimatesPage.waitForEstimateRow(
        sharedDrawingTakeoffEstimate.estimateName
      );
      await allEstimatesPage.goToEstimate(
        sharedDrawingTakeoffEstimate.estimateName
      );

      // Drawing-bearing estimates auto-route to /graphical-takeoff via the
      // drawings resolver chain. Confirm the URL before any tab interaction.
      await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
        timeout: 60_000,
      });

      const estimatePage = new EstimatePage(page);
      // waitForReady() blocks until the Angular NgRx store is fully hydrated
      // (same guard used by graphical-assembly-takeoff.spec.ts — see its
      // "Shared seeded estimate" comment for the full rationale). Without this
      // gate, opening the Assemblies tab before store initialisation can leave
      // the assembly search in a degraded state where the commit is silently
      // dropped.
      await estimatePage.waitForReady();

      // Pre-takeoff baseline — capture the audit-trail row count BEFORE the
      // assembly commit so the post-commit delta assertion is robust against
      // orphaned rows from prior failed runs on this shared estimate.
      const auditTrailBefore = await estimatePage.openAuditTrailTab();
      const rowCountBefore =
        await auditTrailBefore.itemDescriptionCells.count();

      // ── Step 3: Open the Assemblies tab ───────────────────────────────────
      const assembliesTab = await estimatePage.openAssembliesTab();

      // ── Step 3 (continued): Ensure Trimble Assemblies provider ─────────────
      // `ensureTrimbleAssembliesProvider()` is idempotent — no-ops when the
      // dropdown already shows "Trimble Assemblies"; recovers when a prior
      // worker test left a different provider selected.
      await assembliesTab.ensureTrimbleAssembliesProvider();

      // ── Step 4–5: Walk the drilldown tree to the first leaf ───────────────
      // The drilldown walker internally waits for each lazy-loaded child batch
      // to arrive and for the leaf click to populate the results grid, so the
      // subsequent reads + selection are safe without a separate wait.
      await assembliesTab.drillToFirstLeaf();

      // Read the assembly description from the first result row BEFORE
      // selecting it. The results grid `name` column maps to `itemDescription`
      // on the create POST and to the description cell in the audit trail
      // (verified against the product code's `generateLineItem$` effect in
      // `assembly-takeoff.effects.ts`). Reading it here rather than from the
      // POST response is required because the orchestrator 202 body is empty.
      //
      // Scoped to `#resultsGrid [data-test-row="0"]` using the same compound
      // attribute selector pattern as `firstResultTakeoffTypeCell` in
      // AssembliesTabPage — both attributes (`data-test-row` + `data-test-field`)
      // are stamped on the same `<div>` by `mep-grid-cell.component.ts`.
      const firstResultNameCell = assembliesTab.resultsPanel
        .locator("#resultsGrid")
        .locator('[data-test-row="0"][data-test-field="name"]');
      await expect(firstResultNameCell, {
        message:
          "[GraphicalAssembliesDrilldownTakeoff] The first result row's " +
          "description cell is not visible after drillToFirstLeaf(). " +
          "The leaf click may have triggered a search with zero results, or " +
          "the results grid has not finished rendering.",
      }).toBeVisible({ timeout: 10_000 });

      const assemblyDescription = (
        await firstResultNameCell.innerText()
      ).trim();
      expect(
        assemblyDescription,
        "[GraphicalAssembliesDrilldownTakeoff] First result row's description " +
          "is empty — the catalog returned an item with no name. Confirm the " +
          "drilldown leaf resolves to a real assembly entry."
      ).toBeTruthy();

      // Log the discovered takeoff type for CI diagnostics. The drilldown
      // walker lands on the catalog's first leaf, whose assemblyType varies
      // by region and industry. For the canvas commit path the type is
      // informational only — canvas annotations always produce count circles.
      const takeoffType = await assembliesTab.getFirstResultTakeoffType();
      console.log(
        `[GraphicalAssembliesDrilldownTakeoff] Discovered Takeoff Type ` +
          `"${takeoffType}" for "${assemblyDescription}".`
      );

      // ── Step 6: Select first result and click Takeoff ──────────────────────
      await assembliesTab.selectFirstResult();
      // clickTakeoff() opens the assembly takeoff panel and waits for its
      // spinner to hide (a multi-second content-details network round-trip).
      // By the time that settles, setCanvasTool(manualCountTakeoff) has long
      // propagated, so waitForCountTool() can be safely skipped — mirrors the
      // rationale documented in graphical-assembly-takeoff.spec.ts (HON-38494).
      await assembliesTab.clickTakeoff();

      // Confirm we are still on the graphical surface after the panel opens
      // (the drawings resolver must not have redirected away).
      await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
        timeout: 60_000,
      });

      // ── Step 6a: Place canvas count annotations ───────────────────────────
      const canvas = new GraphicalTakeoffCanvasPage(page);
      await canvas.waitForReady();
      // waitForCountTool() is intentionally skipped here — see clickTakeoff()
      // rationale above. The panel spinner hide is the implicit gate for the
      // canvas tool activation on the assembly takeoff path.
      await canvas.placeCountAnnotations(seedCount);

      // ── Step 6b: Right-click commit via context menu ──────────────────────
      // The graphical assembly saga is fully async (orchestrator POST → 202
      // empty body). Intercepting the orchestrator response was the source of
      // the TimeoutError in HON-38494 because the orchestrator returns {} with
      // no inline ids. We rely entirely on the audit-trail API poll below to
      // confirm the saga landed and to extract the line item id for cleanup.
      await canvas.commitViaContextMenu();
      console.log(
        `[GraphicalAssembliesDrilldownTakeoff] Commit clicked; ` +
          `polling for audit-trail row (assemblyDescription="${assemblyDescription}").`
      );

      // ── Step 6c: Audit-trail verification ─────────────────────────────────
      const auditTrail = await estimatePage.openAuditTrailTab();

      // Stage 1: Row-count delta gate.
      // The orchestrator is async (202); allow up to 120 s for the row to
      // materialise. Delta-comparison guards against orphaned rows from prior
      // failed runs masking a missing new row.
      await expect
        .poll(
          async () => auditTrail.itemDescriptionCells.count(),
          {
            timeout: 120_000,
            message:
              `[GraphicalAssembliesDrilldownTakeoff] Audit trail did not gain a ` +
              `new row within 120 s after canvas commit ` +
              `(baseline=${rowCountBefore}).`,
          }
        )
        .toBeGreaterThanOrEqual(rowCountBefore + 1);

      // Stage 2: Find the specific parent row for THIS commit.
      //
      // Scan backwards (newest-first: audit trail is oldest-first in the DOM)
      // to prefer the most recently committed row over any orphaned rows from
      // prior runs that share the same description. Five-field fingerprint:
      //   • itemDescription === assemblyDescription
      //   • catalog         === "Trimble Assemblies"
      //   • count           === seedCount
      //   • drawingId is non-empty and NOT "No drawing"
      // Delegates to the atomic evaluateAll-based POM method — eliminates the
      // inline 30-line closure and unifies the parent-row fingerprint logic
      // with graphical-assembly-takeoff.spec.ts.
      const findParentRowIndex = () =>
        auditTrail.findParentRowIndex({
          description: assemblyDescription,
          catalog: "Trimble Assemblies",
          count: seedCount,
          requiresDrawing: true,
        });

      let parentRowIndex = -1;
      await expect
        .poll(
          async () => {
            parentRowIndex = await findParentRowIndex();
            return parentRowIndex;
          },
          {
            timeout: 60_000,
            message:
              `[GraphicalAssembliesDrilldownTakeoff] Could not find an ` +
              `audit-trail parent row matching ` +
              `description="${assemblyDescription}", ` +
              `catalog="Trimble Assemblies", count=${seedCount}, ` +
              `drawingId≠"No drawing" within 60 s.`,
          }
        )
        .toBeGreaterThanOrEqual(0);

      expect(
        parentRowIndex,
        `[GraphicalAssembliesDrilldownTakeoff] findParentRowIndex() returned ` +
          `-1 after the poll converged — this should not be reachable; the ` +
          `poll assertion above would have failed first.`
      ).toBeGreaterThanOrEqual(0);

      // ── Resolve line item id from audit-trail API ─────────────────────────
      // The orchestrator POST body is always {} (async saga). IDs are extracted
      // from the audit-trail API response, which returns rows newest-first
      // (index 0 = most recently created). We scan from index 0 to prefer
      // the latest matching row — mirrors graphical-assembly-takeoff.spec.ts.
      console.log(
        `[GraphicalAssembliesDrilldownTakeoff] Resolving line item id from ` +
          `audit trail API (estimateId="${estimateId}") ...`
      );
      const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
      console.log(
        `[GraphicalAssembliesDrilldownTakeoff] Audit trail API returned ` +
          `${auditItems.length} rows. ` +
          `Last 3: ${JSON.stringify(auditItems.slice(-3), null, 0)}`
      );
      const normalizeText = normalizeCellText;
      for (let i = 0; i < auditItems.length; i++) {
        const item = auditItems[i] as Record<string, unknown>;
        const desc =
          typeof item.itemDescription === "string"
            ? normalizeText(item.itemDescription)
            : "";
        const drawingId =
          typeof item.drawingId === "string" ? item.drawingId : "";
        // The orchestrator stores the committed count under `assemblyCount`
        // on the parent assembly row (not `count`, which is the flattened
        // grid column name). Mirrors graphical-assembly-takeoff.spec.ts.
        const assemblyCount =
          typeof item.assemblyCount === "number" ? item.assemblyCount : -1;

        if (
          desc === normalizeText(assemblyDescription) &&
          assemblyCount === seedCount &&
          drawingId !== "" &&
          typeof item.id === "string" &&
          item.id
        ) {
          createdLineItemId = item.id;
          if (
            !createdAnnotationGroupId &&
            typeof item.annotationGroupId === "string" &&
            item.annotationGroupId
          ) {
            createdAnnotationGroupId = item.annotationGroupId;
          }
          console.log(
            `[GraphicalAssembliesDrilldownTakeoff] Resolved line item id ` +
              `"${createdLineItemId}" ` +
              `(annotationGroupId="${createdAnnotationGroupId ?? "n/a"}")`
          );
          break;
        }
      }

      // stashIds-style safety: fail loudly rather than allowing the afterEach
      // safety net to silently skip cleanup. A missing id means the orchestrator
      // saga did not persist the assembly — a server-side regression.
      expect(
        createdLineItemId,
        `[GraphicalAssembliesDrilldownTakeoff] Could not resolve a line item id ` +
          `for description="${assemblyDescription}", assemblyCount=${seedCount} ` +
          `from ${auditItems.length} audit trail rows. ` +
          `The orchestrator saga may have dropped the commit.`
      ).toBeTruthy();

      // Explicit narrowing guard — TypeScript cannot narrow on expect().toBeTruthy(),
      // so we assert here to preserve null-safety for all downstream usages.
      if (!createdLineItemId) {
        throw new Error(
          "[GraphicalAssembliesDrilldownTakeoff] createdLineItemId is undefined " +
            "after the toBeTruthy() assertion — this path is unreachable in a " +
            "green run; the guard above would have failed first."
        );
      }

      // ── Verify drawingId displays the shared drawing name ─────────────────
      // `drawingId` is in the skip list for `verifyRowAgainstApi` (the grid
      // column uses a lookup + calculateDisplayValue that replaces the UUID
      // with the drawing's display name). We verify it directly here to
      // confirm the canvas annotation was linked to the correct drawing.
      //
      // Scoped to the SPECIFIC parent row at parentRowIndex so a prior-run
      // orphaned row that already contains drawingName cannot satisfy the
      // assertion on behalf of a newly committed row with a missing drawing.
      const parentRowForDrawingCheck = auditTrail.itemDescriptionCells
        .nth(parentRowIndex)
        .locator("xpath=ancestor::tr[contains(@class,'dx-data-row')][1]");
      await expect
        .poll(
          async () => {
            const text = await parentRowForDrawingCheck
              .locator('[data-test-field="drawingId"]')
              .innerText()
              .catch(() => "");
            return text.includes(sharedDrawingTakeoffEstimate.drawingName);
          },
          {
            timeout: CELL_DISPLAY_VALUE_TIMEOUT_MS,
            message:
              `[GraphicalAssembliesDrilldownTakeoff] Parent row at DOM index ` +
              `${parentRowIndex} does not render ` +
              `drawingId="${sharedDrawingTakeoffEstimate.drawingName}" within ${CELL_DISPLAY_VALUE_TIMEOUT_MS / 1_000} s. ` +
              `The canvas annotation may not have been linked to the drawing.`,
          }
        )
        .toBe(true);

      // ── Expand parent row to reveal assembly detail grid ──────────────────
      const targetCell = auditTrail.itemDescriptionCells.nth(parentRowIndex);
      const parentRow = targetCell.locator(
        "xpath=ancestor::tr[contains(@class, 'dx-data-row')][1]"
      );
      const expandCell = parentRow.locator(".dx-command-expand");
      await expect(expandCell).toBeVisible({ timeout: 5_000 });
      await expandCell.click();

      await expect(auditTrail.assemblyDetailGrid).toBeVisible({
        timeout: 15_000,
      });
      await expect(auditTrail.assemblyDetailRows).not.toHaveCount(0, {
        timeout: 30_000,
      });

      // ── Fetch assembly contents for child row verification ────────────────
      console.log(
        `[GraphicalAssembliesDrilldownTakeoff] Fetching assembly contents ` +
          `for assemblyLineItemId="${createdLineItemId}" ...`
      );
      const expansionChildren = (await estimatesApi.getAssemblyContents(
        estimateId,
        createdLineItemId
      )) as readonly Record<string, unknown>[];

      expect(
        Array.isArray(expansionChildren),
        `[GraphicalAssembliesDrilldownTakeoff] Expansion GET response was not ` +
          `an array. Body: ${JSON.stringify(expansionChildren).slice(0, 2000)}`
      ).toBe(true);

      expect(
        expansionChildren.length,
        `[GraphicalAssembliesDrilldownTakeoff] Expansion GET returned zero ` +
          `children for assemblyLineItemId="${createdLineItemId}". ` +
          `Every Trimble assembly in the catalog has at least one component — ` +
          `a zero-length children array indicates a server-side regression.`
      ).toBeGreaterThan(0);

      // ── Child row verification (Comment 8: extracted to shared helper) ───
      // lengthCountDerivations, detailSkipFields, and the per-child positional
      // verification loop are shared with graphical-assembly-takeoff.spec.ts
      // and trimble-assemblies-drilldown-takeoff.spec.ts via the exported
      // verifyAssemblyDetailChildren helper in audit-trail-assertions.ts.
      await verifyAssemblyDetailChildren({
        auditTrail,
        children: expansionChildren,
        contextLabel: "GraphicalAssembliesDrilldownTakeoff",
      });

      // ── Step 7: Happy-path explicit delete ────────────────────────────────
      // Calling deleteLineItems here proves the delete API works and clears
      // the ids so the afterEach safety net becomes a no-op. If the delete
      // call throws, the test fails and afterEach will NOT retry the delete
      // (ids are cleared AFTER the await — a throw leaves them set for
      // afterEach to catch).
      if (createdLineItemId) {
        await estimatesApi.deleteLineItems(
          estimateId,
          [createdLineItemId],
          createdAnnotationGroupId ? [createdAnnotationGroupId] : []
        );
        // Clear so afterEach does not double-delete.
        createdLineItemId = undefined;
        createdAnnotationGroupId = undefined;
      }
    }
  );
});
