/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-graphical-assembly-edit-and-retakeoff.md
// seed: src/tests/est-mep/drawing-seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import { GraphicalTakeoffCanvasPage } from "../../pages/graphical-takeoff-canvas.page";
import type { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";

/**
 * Drawing-bearing variant of `estimate-assembly-edit-and-re-takeoff.spec.ts`
 * (HON-38421). Both the **seed takeoff** (Step 3, from the Assemblies tab)
 * and the **re-takeoff** (Step 7, from the Estimate Assemblies tab) are
 * committed via **canvas annotation** — the user places count-circle
 * annotations on the drawing canvas and right-clicks to Commit — rather than
 * filling a panel field. This matches the graphical-takeoff user workflow and
 * exercises the async orchestrator endpoint
 * (`POST …/takeofforchestrators/takeofforchestrator/assembly-line-item`,
 * 202 accepted) rather than the synchronous direct endpoint.
 *
 * Canvas interactions use `GraphicalTakeoffCanvasPage`
 * (`placeCountAnnotations` + `commitViaContextMenu`) — the same POM used by
 * `graphical-assembly-takeoff.spec.ts` (HON-38494) — so the canvas
 * interaction layer is not duplicated here.
 *
 * Flow:
 *   1. Navigate to the drawing-bearing estimate (routes to /graphical-takeoff).
 *   2. Seed a count-based Trimble assembly via the Assemblies tab:
 *      canvas annotation × `seedCount` clicks → orchestrator commit.
 *   3. Edit its description from the Audit Trail's Edit toolbar button
 *      (panel-based, same as HON-38421 — the Edit modal does not use the
 *      canvas).
 *   4. Re-take it off from the Estimate Assemblies tab:
 *      canvas annotation × `reTakeoffCount` clicks → orchestrator commit.
 *   5. Verify the audit trail carries two rows for the edited description,
 *      one at each count value.
 *   6. Delete all created line items + annotation groups via API.
 *
 * ## Orchestrator ID extraction
 *
 * The graphical assembly orchestrator typically returns 202 with an empty
 * body (async saga). Line item IDs and annotation group IDs are extracted
 * from the response body when available, and resolved via
 * `estimatesApi.getAuditTrailItems()` as a fallback once the audit-trail
 * row has appeared — the same fallback used by
 * `graphical-assembly-takeoff.spec.ts`.
 *
 * ## Why we MUST mutate the description in the Edit step
 *
 * The Estimate Assemblies tab's data source filters on
 * `catalog === Catalog.EstimateAssembly`. The `updateAssemblyTakeoff`
 * orchestrator only flips the assembly's catalog from `TrimbleAssemblies`
 * to `EstimateAssembly` when a "material" edit (e.g. description) is
 * made. Editing only the count leaves the catalog unchanged, so the row
 * would never appear in the Estimate Assemblies tab and the re-takeoff
 * step could not be exercised.
 *
 * ## Why `verifyRowFromBackend` is not used for assembly parent rows
 *
 * Same two blockers as HON-38421:
 *   1. Field-rename collision: `BACKEND_TO_GRID_FIELD` maps
 *      `quantity → count`, but assembly parents carry `quantity: 0` and
 *      store the user count under `assemblyCount`.
 *   2. Precision floor: the grid rounds `labor` to 3 decimals and
 *      `netPrice`/`unitPrice` to 2, while the backend carries higher
 *      precision. The stable-subset check (`count`, `length`, plus a
 *      separate `drawingId ≠ "No drawing"` assertion) avoids both issues.
 *
 * ## Audit-trail `origin` and `drawingId` for graphical commits
 *
 * For canvas-annotation commits the `drawingId` audit-trail column renders
 * the actual drawing reference (not `"No drawing"`). The `origin` value
 * for graphical assembly commits is not asserted here — its rendered text
 * depends on the product's UI mapping and may differ from `"Manual"`. Only
 * `count` and `length` are checked via `assertSingleAuditRowMatches`; a
 * separate poll verifies `drawingId !== "No drawing"`.
 */

/**
 * Cell expectations for a single audit-trail row, split by type so the
 * normalisation logic mirrors `verifyRowFromBackend`'s shape (numeric
 * cells normalise empty → 0 + currency stripping; text cells compare
 * verbatim).
 */
interface AuditTrailRowExpectation {
  readonly text: Readonly<Record<string, string>>;
  readonly numeric: Readonly<Record<string, number>>;
}

/**
 * Assert that the **single** audit-trail row matching `description`
 * carries the expected cell values. Polls until the snapshot matches
 * within the timeout.
 *
 * Caller contract: `description` must match exactly one row at call time.
 * The internal poll uses `getCellValuesForRow` which returns the FIRST
 * match — do not invoke when the audit trail carries duplicate rows (use
 * {@link assertRowCountsForDescription} for the 2-row case after
 * re-takeoff).
 */
async function assertSingleAuditRowMatches(
  auditTrail: AuditTrailGridPage,
  description: string,
  expected: AuditTrailRowExpectation
): Promise<void> {
  const textFields = Object.keys(expected.text);
  const numericFields = Object.keys(expected.numeric);
  const allFields = [...textFields, ...numericFields];

  await expect
    .poll(
      async () => {
        const snapshot = await auditTrail.getCellValuesForRow(
          description,
          allFields
        );
        if (snapshot === null) return null;
        const normalised: Record<string, string | number> = {};
        for (const field of textFields) {
          normalised[field] = snapshot[field];
        }
        for (const field of numericFields) {
          normalised[field] =
            snapshot[field] === "" ? 0 : Number(snapshot[field]);
        }
        return normalised;
      },
      { timeout: 60_000 }
    )
    .toEqual({ ...expected.text, ...expected.numeric });
}

/**
 * Assert that the set of `count` values across every audit-trail row
 * matching `description` equals `expectedCounts` (compared
 * order-independently). Used after the re-takeoff commit when two rows
 * share the same description.
 *
 * Per-row atomic read: both `itemDescription` and `count` cells are read
 * from the SAME DOM row in a single `evaluateAll` pass, closing the
 * DevExtreme re-render window that would exist between two independent
 * `allInnerTexts()` calls.
 */
async function assertRowCountsForDescription(
  auditTrail: AuditTrailGridPage,
  description: string,
  expectedCounts: readonly number[]
): Promise<void> {
  const sortedExpected = [...expectedCounts].sort((a, b) => a - b);
  await expect
    .poll(
      async () => {
        const rows = await auditTrail.grid
          .locator(".dx-data-row")
          .evaluateAll((rowEls) =>
            rowEls.map((row) => ({
              description: (
                row.querySelector('[data-test-field="itemDescription"]')
                  ?.textContent ?? ""
              ).trim(),
              count: (
                row.querySelector('[data-test-field="count"]')?.textContent ??
                ""
              ).trim(),
            }))
          );
        const matchingCounts: number[] = [];
        for (const row of rows) {
          if (row.description === description) {
            matchingCounts.push(row.count === "" ? 0 : Number(row.count));
          }
        }
        return matchingCounts.sort((a, b) => a - b);
      },
      { timeout: 60_000 }
    )
    .toEqual(sortedExpected);
}

test.describe("Assembly Edit + Re-Takeoff — Drawing-Bearing Estimate", () => {
  // 10-minute budget: the graphical-takeoff surface loads slowly (drawing
  // conversion artefacts); two canvas annotation + orchestrator commit
  // cycles add another ~2 min worst-case. Matches the budget used by
  // graphical-assembly-takeoff.spec.ts (HON-38494).
  test.setTimeout(600_000);

  // IDs tracked separately (one pair per orchestrator commit) rather than
  // via a flat Set — the orchestrator returns at most a bare `{ id }`; there
  // are no children to enumerate inline. The afterEach safety net consumes
  // these when Step 9 was not reached (test failed before explicit delete).
  let seedLineItemId: string | undefined;
  let seedAnnotationGroupId: string | undefined;
  let reTakeoffLineItemId: string | undefined;
  let reTakeoffAnnotationGroupId: string | undefined;
  let estimateIdForCleanup: string | undefined;

  test.beforeEach(() => {
    seedLineItemId = undefined;
    seedAnnotationGroupId = undefined;
    reTakeoffLineItemId = undefined;
    reTakeoffAnnotationGroupId = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    const lineItemIds = [
      seedLineItemId,
      reTakeoffLineItemId,
    ].filter((id): id is string => typeof id === "string" && id.length > 0);
    const annotationGroupIds = [
      seedAnnotationGroupId,
      reTakeoffAnnotationGroupId,
    ].filter((id): id is string => typeof id === "string" && id.length > 0);

    if (lineItemIds.length > 0 && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          lineItemIds,
          annotationGroupIds
        );
      } catch (e) {
        // Log loudly but do not rethrow — stale items must not mask the
        // real test failure. Same rationale as HON-38421 / HON-38494.
        console.error(
          `[GraphicalAssemblyEditAndReTakeoff] afterEach cleanup failed — ` +
            `deleteLineItems([${lineItemIds.join(", ")}]) from estimate ` +
            `${estimateIdForCleanup}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    seedLineItemId = undefined;
    seedAnnotationGroupId = undefined;
    reTakeoffLineItemId = undefined;
    reTakeoffAnnotationGroupId = undefined;
    estimateIdForCleanup = undefined;
  });

  /**
   * Extract the line item id and annotation group id from an orchestrator
   * 202 response body. Both fields are optional — the orchestrator may
   * return an empty body when the saga is dispatched asynchronously.
   * Mirrors the extraction logic in `graphical-assembly-takeoff.spec.ts`.
   */
  function extractOrchIds(body: Record<string, unknown>): {
    lineItemId: string | undefined;
    annotationGroupId: string | undefined;
  } {
    const rawId =
      body?.id ?? body?.lineItemId ?? body?.estimateLineItemId;
    const rawAnnotGroupId = body?.annotationGroupId;
    return {
      lineItemId:
        typeof rawId === "string" && rawId ? rawId : undefined,
      annotationGroupId:
        typeof rawAnnotGroupId === "string" && rawAnnotGroupId
          ? rawAnnotGroupId
          : undefined,
    };
  }

  test("edit a count assembly on a drawing-bearing estimate and re-take it off from Estimate Assemblies tab", async ({
    page,
    estimatesApi,
    sharedDrawingTakeoffEstimate,
  }) => {
    // Step 1 — capture the estimate id into cleanup BEFORE any side-effects
    // so the afterEach safety net can still run even if the seed fails.
    estimateIdForCleanup = sharedDrawingTakeoffEstimate.estimateId;
    const estimateId = sharedDrawingTakeoffEstimate.estimateId;

    // Per-step constants — see spec MD for rationale on each value.
    //
    //   - `seedCount` = number of canvas left-clicks for the seed
    //     annotation; equals the count rendered in the audit trail row.
    //   - `reTakeoffCount` = number of canvas left-clicks for the
    //     re-takeoff; intentionally different so Step 8's two-row
    //     assertion can distinguish rows by count alone.
    const seedCount = 5;
    const reTakeoffCount = 10;

    // Verbatim catalog entry. Re-check if the Trimble Assemblies catalog
    // renames this entry — the search in Step 3 surfaces a clear failure.
    const assemblyDescription = '1 x 15A S/P Switch (1/2" EMT)';

    // The " - Estimate Assembly" suffix flips the assembly's catalog from
    // TrimbleAssemblies → EstimateAssembly so the row appears in the
    // Estimate Assemblies tab (see spec MD for the full rationale).
    const editedDescription = `${assemblyDescription} - Estimate Assembly`;

    // ── Step 2 — Navigate to the drawing-bearing estimate ─────────────
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedDrawingTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(
      sharedDrawingTakeoffEstimate.estimateName
    );

    const estimatePage = new EstimatePage(page);
    // The estimate has a converted drawing → resolver routes to
    // /graphical-takeoff. Assert the URL to confirm drawing routing is active.
    await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
      timeout: 60_000,
    });

    const canvas = new GraphicalTakeoffCanvasPage(page);

    // ── Step 3 — Seed the count assembly via canvas annotation ────────
    //
    // On a drawing-bearing estimate, clicking Takeoff from the Assemblies
    // tab puts the canvas into "Draw new" annotation mode AND opens the
    // assembly takeoff panel. Each left-click on the canvas places a
    // count-circle annotation; right-click → Commit dispatches
    // POST …/takeofforchestrators/takeofforchestrator/assembly-line-item
    // (async 202 orchestrator endpoint, not the sync /v2/assemblylineitem).
    //
    // HON-38228 race-prevention: register the response listener BEFORE
    // calling commitViaContextMenu() so we cannot miss the 202 response.
    const assembliesTab = await estimatePage.openAssembliesTab();
    await assembliesTab.ensureTrimbleAssembliesProvider();
    await assembliesTab.search(assemblyDescription);
    await assembliesTab.selectResultByDescription(assemblyDescription);
    await assembliesTab.clickTakeoff();

    await expect(page).toHaveURL(/graphical-takeoff|drawings/, {
      timeout: 60_000,
    });
    await canvas.waitForReady();

    const seedOrchResp = await canvas.placeCountAnnotationsAndCommit(
      seedCount
    );
    if (seedOrchResp.status() !== 202 || !seedOrchResp.ok()) {
      const body = await seedOrchResp.text().catch(() => "<unreadable body>");
      throw new Error(
        `[GraphicalAssemblyEditAndReTakeoff] Seed orchestrator returned ` +
          `${seedOrchResp.status()} ${seedOrchResp.statusText()} — ${body}`
      );
    }
    let seedOrchBody: Record<string, unknown> = {};
    try {
      seedOrchBody = (await seedOrchResp.json()) as Record<string, unknown>;
    } catch {
      // Empty or non-JSON 202 body — IDs not available inline.
    }
    console.log(
      `[GraphicalAssemblyEditAndReTakeoff] Seed orchestrator body: ` +
        JSON.stringify(seedOrchBody)
    );
    ({ lineItemId: seedLineItemId, annotationGroupId: seedAnnotationGroupId } =
      extractOrchIds(seedOrchBody));

    // ── Step 4 — Verify the seeded row in the Audit Trail ─────────────
    //
    // The orchestrator is async (202) — poll until the parent row appears
    // in the grid, then assert count = seedCount and that a drawing is
    // linked (drawingId ≠ "No drawing"). We don't assert `origin` here:
    // graphical commits may render a different origin label than the
    // panel-based "Manual" used in HON-38421.
    let auditTrail = await estimatePage.openAuditTrailTab();
    await expect
      .poll(
        async () => auditTrail.rowByDescription(assemblyDescription).count(),
        {
          timeout: 60_000,
          message:
            `[GraphicalAssemblyEditAndReTakeoff] Seed audit-trail row for ` +
            `"${assemblyDescription}" never appeared within 60 s.`,
        }
      )
      .toBeGreaterThan(0);

    // Stable-subset numeric check (count + length).
    await assertSingleAuditRowMatches(auditTrail, assemblyDescription, {
      text: {},
      numeric: { length: 0, count: seedCount },
    });

    // Canvas annotation links the row to the drawing — verify that
    // drawingId is not the sentinel "No drawing" value.
    await expect
      .poll(
        async () => {
          const snap = await auditTrail.getCellValuesForRow(
            assemblyDescription,
            ["drawingId"]
          );
          return snap?.drawingId ?? "";
        },
        {
          timeout: 30_000,
          message:
            "[GraphicalAssemblyEditAndReTakeoff] Seed row drawingId should " +
            "not be 'No drawing' after a canvas annotation commit.",
        }
      )
      .not.toBe("No drawing");

    // Resolve line item ID from audit trail API if the orchestrator body
    // was empty — same fallback as graphical-assembly-takeoff.spec.ts.
    if (!seedLineItemId) {
      console.log(
        `[GraphicalAssemblyEditAndReTakeoff] Seed orchestrator returned no ` +
          `id — resolving from audit trail API...`
      );
      const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
      for (const item of auditItems) {
        const it = item as Record<string, unknown>;
        const desc =
          typeof it.itemDescription === "string"
            ? it.itemDescription.trim()
            : "";
        const assemblyCount =
          typeof it.assemblyCount === "number" ? it.assemblyCount : -1;
        const drawingId =
          typeof it.drawingId === "string" ? it.drawingId : "";
        if (
          desc === assemblyDescription &&
          assemblyCount === seedCount &&
          drawingId !== "" &&
          typeof it.id === "string" &&
          it.id
        ) {
          seedLineItemId = it.id;
          if (
            !seedAnnotationGroupId &&
            typeof it.annotationGroupId === "string" &&
            it.annotationGroupId
          ) {
            seedAnnotationGroupId = it.annotationGroupId;
          }
          break;
        }
      }
      console.log(
        `[GraphicalAssemblyEditAndReTakeoff] Resolved seed line item id: ` +
          `"${seedLineItemId ?? "NOT FOUND"}" ` +
          `(annotationGroupId="${seedAnnotationGroupId ?? "n/a"}")`
      );
    }

    // ── Step 5 — Open the Edit Takeoff Assembly modal ─────────────────
    //
    // The Edit flow is panel-based regardless of drawing context — the
    // audit trail's Edit toolbar button always opens the
    // `<mep-assembly-takeoff-panel>` in edit mode and commits via
    // `POST .../v2/assemblylineitem/update` (NOT the orchestrator).
    await auditTrail.selectRowByDescription(assemblyDescription);

    // Register the update-POST listener BEFORE clicking Edit
    // (HON-38228 race-prevention).
    const editResponsePromise = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v2\/assemblylineitem\/update(?:\?|$)/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const editPanel = await auditTrail.clickEditAssembly();

    // ── Step 6 — Edit description only, then commit ────────────────────
    //
    // Intentionally leave count untouched so Step 7's assertion can prove
    // the edit was scoped (seed row count remains seedCount; re-takeoff
    // row carries reTakeoffCount).
    await editPanel.fillDescription(editedDescription);
    await editPanel.clickCommit();

    const editRawResponse = await editResponsePromise;
    if (!editRawResponse.ok()) {
      const body = await editRawResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[GraphicalAssemblyEditAndReTakeoff] Edit POST returned ` +
          `${editRawResponse.status()} ${editRawResponse.statusText()} — ${body}`
      );
    }
    // The /update response body is the bare-bones `{ id }` echo.
    const editAck = (await editRawResponse.json()) as { id: string };
    if (seedLineItemId) {
      expect(
        editAck.id,
        "Edit POST must echo the SAME id as the seed — " +
          "`updateAssemblyTakeoff` is an in-place mutation, not delete + recreate."
      ).toBe(seedLineItemId);
    } else {
      // Seed id could not be resolved from the orchestrator body or API;
      // capture it now from the edit response so cleanup can still run.
      seedLineItemId = editAck.id;
    }

    // Stability gate — panel auto-closes once the update resolves.
    await expect(editPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 7 — Verify the edited row in the Audit Trail ─────────────
    //
    // Row is now keyed on editedDescription. Count MUST still be
    // seedCount — edit was description-only.
    auditTrail = await estimatePage.openAuditTrailTab();
    await expect
      .poll(
        async () => auditTrail.rowByDescription(editedDescription).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);
    await assertSingleAuditRowMatches(auditTrail, editedDescription, {
      text: {},
      numeric: { length: 0, count: seedCount },
    });

    // ── Steps 4–5 (user) — Open Estimate Assemblies tab, select, Takeoff
    //
    // On a drawing-bearing estimate, clicking Takeoff from the Estimate
    // Assemblies tab ALSO enters the canvas into "Draw new" annotation
    // mode. `clickTakeoff()` calls `panel.expectVisible()` internally,
    // which provides enough time for the canvas tool to activate.
    const estimateAssembliesTab =
      await estimatePage.openEstimateAssembliesTab();
    await estimateAssembliesTab.selectRowByDescription(editedDescription);
    await estimateAssembliesTab.clickTakeoff();

    // ── Step 6 (user) — Annotate count quantity and Commit ────────────
    //
    // Place reTakeoffCount annotations (distinct from seedCount so the
    // two rows are distinguishable in Step 8). Commit via the canvas
    // context menu — same orchestrator endpoint as the seed.
    //
    // Why waitForCountTool() is required here but skipped for the seed
    //   The seed's `assembliesTab.clickTakeoff()` (via the catalog path)
    //   fires `AssemblyTakeoffPanelPage.expectVisible()`, which blocks on
    //   a network round-trip to load the assembly's content details. By
    //   the time that spinner resolves, `setCanvasTool(manualCountTakeoff)`
    //   has long since propagated.
    //
    //   `estimateAssembliesTab.clickTakeoff()` (Estimate Assemblies path)
    //   also calls `panel.expectVisible()`, but the panel is pre-populated
    //   from the estimate's local state — no content-details network
    //   round-trip fires. The panel becomes visible in a single
    //   change-detection tick, which is NOT enough time for the
    //   `queueMicrotask(() => setCanvasTool(...))` dispatch to propagate.
    //   Without this gate, `placeCountAnnotations()` fires before the
    //   canvas enters draw-new mode: the left-clicks land on the drawing
    //   but register no annotation circles, and the subsequent
    //   right-click context menu shows no "Commit" item.
    await canvas.waitForReady();
    await canvas.waitForCountTool();

    const reTakeoffOrchResp = await canvas.placeCountAnnotationsAndCommit(
      reTakeoffCount
    );
    if (reTakeoffOrchResp.status() !== 202 || !reTakeoffOrchResp.ok()) {
      const body = await reTakeoffOrchResp
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[GraphicalAssemblyEditAndReTakeoff] Re-takeoff orchestrator returned ` +
          `${reTakeoffOrchResp.status()} ${reTakeoffOrchResp.statusText()} — ${body}`
      );
    }
    let reTakeoffOrchBody: Record<string, unknown> = {};
    try {
      reTakeoffOrchBody = (await reTakeoffOrchResp.json()) as Record<
        string,
        unknown
      >;
    } catch {
      // Empty or non-JSON 202 body.
    }
    console.log(
      `[GraphicalAssemblyEditAndReTakeoff] Re-takeoff orchestrator body: ` +
        JSON.stringify(reTakeoffOrchBody)
    );
    ({
      lineItemId: reTakeoffLineItemId,
      annotationGroupId: reTakeoffAnnotationGroupId,
    } = extractOrchIds(reTakeoffOrchBody));

    // ── Step 6 verify (user) / Step 8 — Two-row audit trail ───────────
    //
    // After the re-takeoff, the grid must carry exactly 2 rows for
    // editedDescription: the edited seed (count = seedCount) and the new
    // re-takeoff (count = reTakeoffCount). Count comparison is
    // order-independent — sort ascending on both sides.
    auditTrail = await estimatePage.openAuditTrailTab();
    await expect
      .poll(
        async () => auditTrail.rowByDescription(editedDescription).count(),
        {
          timeout: 60_000,
          message:
            `[GraphicalAssemblyEditAndReTakeoff] Expected 2 audit-trail rows ` +
            `for "${editedDescription}" but never reached that count within 60 s.`,
        }
      )
      .toBe(2);
    await assertRowCountsForDescription(auditTrail, editedDescription, [
      seedCount,
      reTakeoffCount,
    ]);

    // Verify the re-takeoff row's columns match the expected values.
    // The re-takeoff row is the newer one (higher sequence), but we verify
    // it independently by count to ensure all columns are correct.
    await assertSingleAuditRowMatches(auditTrail, editedDescription, {
      text: {},
      numeric: { length: 0, count: reTakeoffCount },
    });

    // Canvas annotation links the re-takeoff row to the drawing — verify
    // that drawingId is not the sentinel "No drawing" value (same check
    // as the seed row).
    await expect
      .poll(
        async () => {
          const rows = await auditTrail.grid
            .locator(".dx-data-row")
            .evaluateAll((rowEls) =>
              rowEls.map((row) => ({
                description: (
                  row.querySelector('[data-test-field="itemDescription"]')
                    ?.textContent ?? ""
                ).trim(),
                drawingId: (
                  row.querySelector('[data-test-field="drawingId"]')
                    ?.textContent ?? ""
                ).trim(),
                count: (
                  row.querySelector('[data-test-field="count"]')?.textContent ??
                  ""
                ).trim(),
              }))
            );
          // Find the re-takeoff row: matches description + reTakeoffCount
          for (const row of rows) {
            if (
              row.description === editedDescription &&
              (row.count === String(reTakeoffCount) || row.count === "")
            ) {
              return row.drawingId;
            }
          }
          return "";
        },
        {
          timeout: 30_000,
          message:
            "[GraphicalAssemblyEditAndReTakeoff] Re-takeoff row drawingId " +
            "should not be 'No drawing' after a canvas annotation commit.",
        }
      )
      .not.toBe("No drawing");

    // Resolve re-takeoff line item ID from audit trail API if orchestrator
    // body was empty. Must not collide with the seed's ID.
    if (!reTakeoffLineItemId) {
      console.log(
        `[GraphicalAssemblyEditAndReTakeoff] Re-takeoff orchestrator returned ` +
          `no id — resolving from audit trail API...`
      );
      const auditItems = await estimatesApi.getAuditTrailItems(estimateId);
      for (const item of auditItems) {
        const it = item as Record<string, unknown>;
        const desc =
          typeof it.itemDescription === "string"
            ? it.itemDescription.trim()
            : "";
        const assemblyCount =
          typeof it.assemblyCount === "number" ? it.assemblyCount : -1;
        const drawingId =
          typeof it.drawingId === "string" ? it.drawingId : "";
        if (
          desc === editedDescription &&
          assemblyCount === reTakeoffCount &&
          drawingId !== "" &&
          typeof it.id === "string" &&
          it.id &&
          it.id !== seedLineItemId
        ) {
          reTakeoffLineItemId = it.id;
          if (
            !reTakeoffAnnotationGroupId &&
            typeof it.annotationGroupId === "string" &&
            it.annotationGroupId
          ) {
            reTakeoffAnnotationGroupId = it.annotationGroupId;
          }
          break;
        }
      }
      console.log(
        `[GraphicalAssemblyEditAndReTakeoff] Resolved re-takeoff line item id: ` +
          `"${reTakeoffLineItemId ?? "NOT FOUND"}" ` +
          `(annotationGroupId="${reTakeoffAnnotationGroupId ?? "n/a"}")`
      );
    }

    // ── Step 7 (user) / Step 9 — Delete all created items via API ─────
    //
    // Explicit delete within the test body makes the intent visible as a
    // named step. Clearing the variables afterwards makes the afterEach
    // safety net a no-op on the happy path.
    const lineItemIds = [
      seedLineItemId,
      reTakeoffLineItemId,
    ].filter((id): id is string => typeof id === "string" && id.length > 0);
    const annotationGroupIds = [
      seedAnnotationGroupId,
      reTakeoffAnnotationGroupId,
    ].filter((id): id is string => typeof id === "string" && id.length > 0);

    if (lineItemIds.length > 0) {
      await estimatesApi.deleteLineItems(
        estimateId,
        lineItemIds,
        annotationGroupIds
      );
    }
    seedLineItemId = undefined;
    seedAnnotationGroupId = undefined;
    reTakeoffLineItemId = undefined;
    reTakeoffAnnotationGroupId = undefined;
  });
});
