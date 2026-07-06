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
import { verifyRowAgainstApi } from "../../utils/audit-trail-assertions";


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
      const findParentRowIndex = async (): Promise<number> => {
        const normalize = AuditTrailGridPage.normalizeCellText;
        // Atomic per-row read — four separate allInnerTexts() calls create a
        // TOCTOU gap where DevExtreme can re-render between reads, causing the
        // description at index i to no longer correspond to the catalog at
        // index i. evaluateAll reads all four fields from each row in a single
        // browser-side pass, closing that window.
        const rows = await auditTrail.grid
          .locator(".dx-data-row")
          .evaluateAll((rowEls: Element[]) =>
            rowEls.map((row) => ({
              description: (
                row
                  .querySelector('[data-test-field="itemDescription"]')
                  ?.textContent ?? ""
              ).trim(),
              catalog: (
                row
                  .querySelector('[data-test-field="catalog"]')
                  ?.textContent ?? ""
              ).trim(),
              count: (
                row
                  .querySelector('[data-test-field="count"]')
                  ?.textContent ?? ""
              ).trim(),
              drawingId: (
                row
                  .querySelector('[data-test-field="drawingId"]')
                  ?.textContent ?? ""
              ).trim(),
            }))
          );

        for (let i = rows.length - 1; i >= 0; i--) {
          const description = normalize(rows[i].description);
          const catalog = normalize(rows[i].catalog);
          const drawingId = normalize(rows[i].drawingId);
          const count =
            rows[i].count === "" ? 0 : Number(rows[i].count.replace(/,/g, ""));

          if (
            description === normalize(assemblyDescription) &&
            catalog === "Trimble Assemblies" &&
            Number.isFinite(count) &&
            count === seedCount &&
            drawingId !== "" &&
            drawingId !== "No drawing"
          ) {
            return i;
          }
        }
        return -1;
      };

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
      const normalizeText = AuditTrailGridPage.normalizeCellText;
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
            timeout: 15_000,
            message:
              `[GraphicalAssembliesDrilldownTakeoff] Parent row at DOM index ` +
              `${parentRowIndex} does not render ` +
              `drawingId="${sharedDrawingTakeoffEstimate.drawingName}" within 15 s. ` +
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
          `for assemblyLineItemId="${createdLineItemId!}" ...`
      );
      const expansionChildren = (await estimatesApi.getAssemblyContents(
        estimateId,
        createdLineItemId!
      )) as readonly {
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
        `[GraphicalAssembliesDrilldownTakeoff] Expansion GET response was not ` +
          `an array. Body: ${JSON.stringify(expansionChildren).slice(0, 2000)}`
      ).toBe(true);

      expect(
        expansionChildren.length,
        `[GraphicalAssembliesDrilldownTakeoff] Expansion GET returned zero ` +
          `children for assemblyLineItemId="${createdLineItemId!}". ` +
          `Every Trimble assembly in the catalog has at least one component — ` +
          `a zero-length children array indicates a server-side regression.`
      ).toBeGreaterThan(0);

      // ── Child row derived-field map ───────────────────────────────────────
      // The detail grid's `length` and `count` columns are NOT direct API fields.
      // The column definition computes them per row from `measureType + quantity`:
      //   length = measureType === "Length" ? quantity : null
      //   count  = measureType === "Count"  ? quantity : null
      // Verified against
      // `takeoff-audit-trail-assembly-detail-grid-column-definition.ts:85-102`.
      // Mirrors trimble-assemblies-drilldown-takeoff.spec.ts (HON-38420).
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

      // Skip set for child rows: `catalog` renders via a source-cell template
      // (icon + localised label), `priceOrigin` is a boolean checkbox,
      // `drawingId` is a lookup-derived display name. These three are
      // untextable via `.innerText()`. Matches HON-38420.
      const detailSkipFields = new Set(["catalog", "priceOrigin", "drawingId"]);

      // Snapshot all detail rows positionally before the per-row loop.
      // Positional pairing (API index i ↔ DOM index i) is correct for
      // assemblies with duplicate-description components — description-based
      // lookups would silently collapse duplicates onto the first occurrence.
      const detailSnapshot = await auditTrail.snapshotAllAssemblyDetailRows();

      // Positional cardinality guard — surface API/DOM count mismatch before
      // the per-row loop misaligns rows silently.
      expect(
        detailSnapshot.length,
        `[GraphicalAssembliesDrilldownTakeoff] Positional cardinality mismatch — ` +
          `expansion GET returned ${expansionChildren.length} children but the ` +
          `detail grid rendered ${detailSnapshot.length} rows.`
      ).toBe(expansionChildren.length);

      // Per-child dynamic verification against the expansion GET response.
      // Mirrors trimble-assemblies-drilldown-takeoff.spec.ts step 9.
      for (let i = 0; i < expansionChildren.length; i++) {
        const child = expansionChildren[i];
        const domRow = detailSnapshot[i];

        const childDescription =
          typeof child.itemDescription === "string"
            ? child.itemDescription
            : "";
        expect(
          childDescription,
          `[GraphicalAssembliesDrilldownTakeoff] Expansion GET item at index ` +
            `${i} is missing an itemDescription. ` +
            `id=${JSON.stringify(child.id)}`
        ).toBeTruthy();

        // Positional sanity: DOM row at index i must describe the same item
        // as API child at index i. Sort-order drift surfaces here as a
        // one-line diagnostic rather than N confusing per-field diffs.
        const expectedDescription =
          AuditTrailGridPage.normalizeCellText(childDescription);
        expect(
          domRow.itemDescription,
          `[GraphicalAssembliesDrilldownTakeoff:child[${i}]] Positional ` +
            `description mismatch — detail grid row ${i} renders ` +
            `"${domRow.itemDescription}" but API child ${i} has ` +
            `"${expectedDescription}".`
        ).toBe(expectedDescription);

        await verifyRowAgainstApi({
          auditTrail,
          apiRecord: child as unknown as Record<string, unknown>,
          scope: "detail",
          rowIdentifierValue: childDescription,
          preSnapshotCells: domRow.cells,
          skipFields: detailSkipFields,
          derivedFields: lengthCountDerivations,
          contextLabel:
            `GraphicalAssembliesDrilldownTakeoff:child[index=${i},id=${
              typeof child.id === "string" ? child.id : "?"
            }]`,
        });
      }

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
