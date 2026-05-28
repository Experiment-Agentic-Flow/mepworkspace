/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/EstMep-EstimateAssemblyEditAndReTakeoff.md
// seed: src/Tests/EstMep/Estimate.seed.spec.ts

import { test, expect } from "../../Fixtures/index";
import type { IEstimateLineItem } from "../../Core/Configuration/types";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";
import { EstimatePage } from "../../Pages/estimate.page";
import type { AuditTrailGridPage } from "../../Pages/audit-trail-grid.page";

/**
 * HON-38421 — Edit a count-based Trimble assembly takeoff and re-take it off
 * from the Estimate Assemblies tab (with audit-trail validation).
 *
 * Builds on HON-38340 (`EstimateAssemblyTakeoff.spec.ts`), which proved the
 * create-takeoff path (`POST …/v2/assemblylineitem`) and the dynamic
 * audit-trail verifier (`AuditTrailGridPage.verifyRowFromBackend`). This
 * scenario exercises the two adjacent flows that HON-38340 explicitly listed
 * as non-goals:
 *
 *   - **Editing** an existing assembly takeoff via the audit-trail's "Edit
 *     Assembly" toolbar button. The modal that opens is the SAME
 *     `<mep-assembly-takeoff-panel id="assemblyTakeoffPanel">` the create
 *     flow uses, just with `[isEditMode]="true"` and a translated title
 *     (verified against
 *     `libs/hcui/takeoff/assemblies/feature/src/lib/components/`
 *     `edit-assembly-panel/edit-assembly-panel.component.html:1-12`). The
 *     Commit click dispatches `POST …/v2/assemblylineitem/update`
 *     (NOT `/replace` — see the inline endpoint rationale at Step 5).
 *
 *   - **Re-taking off** the (now edited) assembly from the Estimate
 *     Assemblies tab. Selecting a row in the per-estimate grid and
 *     clicking Takeoff re-uses the same `<mep-assembly-takeoff-panel>`
 *     to commit a SECOND assembly line item using the existing one as
 *     its definition. The Commit dispatches a fresh
 *     `POST …/v2/assemblylineitem` (the create endpoint, not replace).
 *
 * Step 1 (Create Estimate) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture.
 *
 * UI steps:
 *   2. Navigate to Estimate detail.
 *   3. Open Assemblies tab → ensure Trimble Assemblies provider → search
 *      for `1 x 15A S/P Switch (1/2" EMT)` → click Takeoff → set
 *      Count = 5 → Commit. This is the same path a real user takes when
 *      seeding an assembly into an estimate. Capture the
 *      `assemblylineitem` POST response so cleanup has the seed parent +
 *      child ids.
 *   4. Open Audit Trail tab, verify the seeded row reflects count = 5.
 *   5. Select the row, click Edit, set Count = 10, Save Changes,
 *      capture the `update` POST response.
 *   6. Verify the edited row now reflects count = 10.
 *   7. Open Estimate Assemblies tab. Select the (now-edited) assembly
 *      row, click Takeoff.
 *   8. Set Count = 10 again, Commit. Capture the new
 *      `assemblylineitem` POST response and add its ids to cleanup.
 *   9. Open Audit Trail tab again. Verify the row count grew by 1
 *      (the re-takeoff event added a second row with the same
 *      description) and that BOTH rows reflect count = 10.
 *  10. (afterEach) Bulk-delete every line item we created (seed parent +
 *      children, edited parent's children if any, and re-takeoff parent
 *      + children) via the cleanup id Set.
 *
 * ## Why we seed Step 3 via UI rather than API
 *
 * An earlier revision of this spec seeded via a "snapshot-and-replay"
 * API method that POSTed a captured `EstimateLineItem` graph fixture
 * (`Estimates.createAssemblyLineItemFromTemplate`). That approach
 * traded ~30s of wall-clock for a 500+ line JSON fixture per template,
 * a fixed seed count baked into the capture, and ongoing maintenance
 * whenever the Topaz/Trimble Assemblies catalog drifted. We chose the
 * UI seed instead because:
 *
 *   - The seed is supporting infrastructure for this spec; the actual
 *     coverage is the Edit + Re-takeoff path (Steps 5-9).
 *   - Driving the same Assemblies-tab flow a real user takes keeps the
 *     test honest — if that flow ever breaks, this spec catches it
 *     even though it's not the spec's primary coverage area.
 *   - No fixtures to maintain when the catalog adds or re-prices
 *     components, and no fixed-count limitation.
 *
 * ## Why this spec does not use `verifyRowFromBackend` for the assembly rows
 *
 * The dynamic verifier was authored against an HON-38344 probe of a
 * **non-assembly** Trade Service item. Two structural issues prevent it
 * from running clean against an assembly parent today:
 *
 *   1. **Field-rename collision.** `BACKEND_TO_GRID_FIELD` maps
 *      `quantity → count`, but for an assembly parent the server returns
 *      `quantity: 0` and stores the user-entered count under
 *      `assemblyCount`. The verifier therefore asserts Expected count = 0
 *      while the grid renders the real count from `assemblyCount`.
 *   2. **Precision floor on rendered numerics.** The grid's `labor`
 *      cell rounds to 3 decimals and `netPrice` / `unitPrice` to 2,
 *      while the backend response carries higher precision (e.g.
 *      `labor: 1.7635`, `netPrice: 227.384315`). The validator
 *      compares the rounded grid value (1.764, 227.38) against the
 *      unrounded backend value and diffs at the 4th / 3rd decimal.
 *
 * Extending the verifier to handle these is tracked as a follow-up.
 * For now we use the same stable-subset check HON-38340 settled on:
 * `length`, `count`, `origin`, `drawingId`. These are the cells that
 * directly reflect the user-driven takeoff inputs + render-time
 * invariants — pricing / labor accuracy is covered by the assembly
 * takeoff panel's own Price / Labor section, not by the audit trail.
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
 * within the timeout; mirrors HON-38340's inline check but factored out
 * so the three audit-trail checks in this spec stay readable.
 *
 * Caller contract: the description must match **exactly one** row at
 * call time. The internal poll uses `getCellValuesForRow` which returns
 * the FIRST match, so callers must not invoke this helper when the
 * audit trail carries duplicate rows (use {@link assertAllRowsMatchCount}
 * for the 2-row case after re-takeoff).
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
          // Empty cell normalises to 0 (mirrors the contract HON-38253 /
          // HON-38322 / HON-38340 use).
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
 * Assert that **every** audit-trail row matching `description` renders
 * `expectedCount` in its `count` cell. Used after the re-takeoff
 * commit, when the description matches two rows (the edited seed +
 * the freshly created re-takeoff) and we want to prove both reflect
 * the same user-entered count.
 *
 * Reads the `count` column's `allInnerTexts()` once and walks every
 * matching row, so we never depend on a per-row lookup that would have
 * to disambiguate duplicate descriptions.
 */
async function assertAllRowsMatchCount(
  auditTrail: AuditTrailGridPage,
  description: string,
  expectedCount: number
): Promise<void> {
  await expect
    .poll(
      async () => {
        const descriptionTexts =
          await auditTrail.itemDescriptionCells.allInnerTexts();
        const countTexts = await auditTrail.grid
          .locator('[data-test-field="count"]')
          .allInnerTexts();
        // Defensive: if the count column hasn't hydrated yet, retry.
        if (countTexts.length !== descriptionTexts.length) return null;
        const matchingCounts: number[] = [];
        for (let i = 0; i < descriptionTexts.length; i++) {
          if (descriptionTexts[i].trim() === description) {
            const raw = countTexts[i].trim();
            matchingCounts.push(raw === "" ? 0 : Number(raw));
          }
        }
        return matchingCounts;
      },
      { timeout: 60_000 }
    )
    .toEqual([expectedCount, expectedCount]);
}

test.describe("Estimate Assembly Edit + Re-Takeoff (UI)", () => {
  // 300 s matches the assembly-create / length / count specs. The
  // edit and re-takeoff each issue one POST; the heavy phases are the
  // same as HON-38340 (initial dblclick + tab switches + panel mounts).
  test.setTimeout(300_000);

  /**
   * Aggregated ids of EVERY line item we created during the test, so
   * the `afterEach` bulk-delete is safe even if either the edit
   * (in-place mutation, server may renumber children) or the
   * re-takeoff (new parent + new children) fails partway through.
   *
   * Why a `Set` rather than an array
   *   The edit POST can return the parent's existing children with the
   *   same ids — the seed and edit responses then both list the same
   *   child line items. Deduping via a Set keeps the delete payload
   *   minimal and matches the orchestrator's idempotent contract for
   *   already-deleted ids.
   */
  let lineItemIdsForCleanup: Set<string> | undefined;
  let estimateIdForCleanup: string | undefined;

  test.beforeEach(() => {
    lineItemIdsForCleanup = new Set();
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (
      lineItemIdsForCleanup &&
      lineItemIdsForCleanup.size > 0 &&
      estimateIdForCleanup
    ) {
      const ids = Array.from(lineItemIdsForCleanup);
      try {
        await estimatesApi.deleteLineItems(estimateIdForCleanup, ids);
      } catch (e) {
        // Log loudly (see HON-38340's spec for the rationale on
        // `console.error` vs `console.warn`). Cleanup failures must
        // be visible without failing the test result — stale line
        // items only matter in aggregate.
        console.error(
          `[EstimateAssemblyEditAndReTakeoff] Failed to delete line items ` +
            `${JSON.stringify(ids)} from estimate ${estimateIdForCleanup}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    lineItemIdsForCleanup = undefined;
    estimateIdForCleanup = undefined;
  });

  /**
   * Drain a parent `EstimateLineItem` (the parent id + every child id)
   * into the cleanup set so the `afterEach` DELETE covers it. The
   * orchestrator's delete saga cascades from parent to children
   * server-side, but passing both explicitly remains safe (the saga
   * dedupes already-deleted ids) and is more robust against future
   * changes to the cascade contract.
   */
  function stashIdsForCleanup(lineItem: IEstimateLineItem): void {
    if (!lineItemIdsForCleanup) {
      throw new Error(
        "[EstimateAssemblyEditAndReTakeoff] stashIdsForCleanup() called " +
          "before beforeEach initialised the cleanup Set. Did a test " +
          "skip beforeEach?"
      );
    }
    lineItemIdsForCleanup.add(lineItem.id);
    if (Array.isArray(lineItem.children)) {
      for (const child of lineItem.children as readonly {
        id?: unknown;
      }[]) {
        if (typeof child.id === "string" && child.id.length > 0) {
          lineItemIdsForCleanup.add(child.id);
        }
      }
    }
  }

  test("edit a count assembly takeoff and re-take it off from Estimate Assemblies tab", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    // Assigned before any side-effects so `afterEach` can still run
    // even if the seed below fails partway through.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // Per-step constants — collected here so reviewers can see the
    // entire test's data shape in one place.
    //
    //   - `seedCount` is what the UI seed step types into the assembly
    //     takeoff panel's Count field. Audit-trail Step 4 asserts this
    //     value.
    //   - `editedCount` is what the test types into the Edit modal.
    //   - `reTakeoffCount` is what the test types into the re-takeoff
    //     panel. Matches the screenshot attached to HON-38421's ticket
    //     (count = 10 in the Estimate Assemblies tab panel).
    const seedCount = 5;
    const editedCount = 10;
    const reTakeoffCount = 10;

    // Assembly description used for the UI seed search + audit-trail
    // row lookups. Verbatim text from the Trimble Assemblies catalog —
    // re-check if the catalog ever rewords this entry (the search +
    // result-match in Step 3 will surface a clear failure if it does).
    const assemblyDescription = '1 x 15A S/P Switch (1/2" EMT)';

    // Edited description used in Step 6's Edit Takeoff Assembly modal.
    //
    // Why we MUST mutate the description (not just the count)
    //   The Estimate Assemblies tab's data source filters on
    //   `catalog === Catalog.EstimateAssembly` — the
    //   `updateAssemblyTakeoff` orchestrator only flips the assembly's
    //   `catalog` from its library value (`TrimbleAssemblies`) to
    //   `EstimateAssembly` when the user makes a "material" edit such as
    //   the description. Editing JUST the count keeps the assembly on
    //   its original library catalog, so the row never appears in
    //   Step 8's Estimate Assemblies tab and the re-takeoff path can't
    //   be exercised.
    //
    // Why the " - Estimate Assembly" suffix
    //   Self-documenting in screenshots and CI logs (a maintainer
    //   reading a failed audit-trail screenshot immediately knows the
    //   row was mutated by the edit-modal step, rather than wondering
    //   what a stray "ii" or "x" suffix means). The string is also
    //   short and ASCII-only, so the audit-trail row lookups in
    //   Steps 7–9 stay stable across DOM whitespace normalisation
    //   and won't collide with the library description.
    const editedDescription = `${assemblyDescription} - Estimate Assembly`;

    // ── Step 2 — Navigate to the Estimate detail page ─────────────
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // ── Step 3 — Seed the count assembly via the Assemblies tab ───
    //
    // Drives the same path a real user takes: open Assemblies tab,
    // ensure Trimble Assemblies provider, search by exact description,
    // pick the matching result, click Takeoff, fill Count, Commit.
    //
    // Endpoint
    //   The Commit click dispatches the unified
    //   `assemblySelectedForTakeoff` action which eventually fires
    //   `POST .../v2/assemblylineitem` (the same endpoint the
    //   audit-trail Re-takeoff in Step 8 uses). We capture the
    //   response body so cleanup has the parent + child ids.
    //
    // Anchor
    //   `(?:\?|$)` keeps the regex from matching the
    //   `/v2/assemblylineitem/update` or `/calculate-pricelabor`
    //   siblings.
    const assembliesTab = await estimatePage.openAssembliesTab();
    await assembliesTab.ensureTrimbleAssembliesProvider();
    await assembliesTab.search(assemblyDescription);
    await assembliesTab.selectResultByDescription(assemblyDescription);

    const seedResponsePromise = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v2\/assemblylineitem(?:\?|$)/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const seedTakeoffPanel = await assembliesTab.clickTakeoff();
    await seedTakeoffPanel.fillCount(String(seedCount));
    await seedTakeoffPanel.clickCommit();

    const seedRawResponse = await seedResponsePromise;
    if (!seedRawResponse.ok()) {
      const body = await seedRawResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyEditAndReTakeoff] Seed takeoff POST returned ` +
          `${seedRawResponse.status()} ${seedRawResponse.statusText()} — ${body}`
      );
    }
    const seedLineItem =
      (await seedRawResponse.json()) as IEstimateLineItem;
    stashIdsForCleanup(seedLineItem);

    expect(
      seedLineItem.id,
      "Seed takeoff POST must return a parent line item id."
    ).toBeTruthy();
    expect(seedLineItem.itemDescription).toBe(assemblyDescription);

    // Stability gate — the panel auto-closes once the create resolves.
    await expect(seedTakeoffPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 4 — Verify the seeded row in the Audit Trail (baseline) ──
    //
    // Hardcoded stable-subset check (length, count, origin, drawingId)
    // — see the class JSDoc for why we deliberately don't use
    // `verifyRowFromBackend` on assembly parents yet.
    const expectedAfterSeed: AuditTrailRowExpectation = {
      text: { origin: "Manual", drawingId: "No drawing" },
      numeric: { length: 0, count: seedCount },
    };
    let auditTrail = await estimatePage.openAuditTrailTab();
    await expect
      .poll(
        async () => auditTrail.rowByDescription(assemblyDescription).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);
    await assertSingleAuditRowMatches(
      auditTrail,
      assemblyDescription,
      expectedAfterSeed
    );

    // ── Step 5 — Open the Edit Takeoff Assembly modal ─────────────
    //
    // Select the seeded row (leftmost row-selector checkbox), then
    // click the audit-trail's left-toolbar Edit button. The modal
    // opens as the same `<mep-assembly-takeoff-panel>` the create
    // flow uses, so we drive `fillDescription` / `fillCount` /
    // `clickCommit` on the returned POM exactly as we would for a
    // create.
    await auditTrail.selectRowByDescription(assemblyDescription);

    // Register the edit-POST listener BEFORE clicking Save Changes.
    //
    // Endpoint
    //   The Edit Takeoff Assembly modal commits via the
    //   `AssemblyAction.takeoffEdited` action, which the
    //   `updateAssemblyTakeoff$` effect routes to
    //   `assemblyTakeoffService.updateAssemblyTakeoff(...)` —
    //   `POST .../v2/assemblylineitem/update`. NOT `/replace`:
    //   `editAssembly` on `EstimateLineItemService` exists but the
    //   audit-trail Edit flow does not invoke it (verified against
    //   `libs/hcui/takeoff/assemblies/data-access/src/lib/+state/`
    //   `assembly-takeoff.effects.ts:286` + `services/`
    //   `assembly-takeoff.service.ts:22`).
    //
    // Anchor
    //   `/update(?:\?|$)` excludes the sibling POSTs that fire on the
    //   same panel from filling the inputs (`/calculate-pricelabor`)
    //   or from unrelated flows (`/replace`, `/replaceAssembly`).
    //
    // Response shape
    //   The endpoint returns ONLY `{ id }` (a string echoing the
    //   updated parent's id), not a full `IEstimateLineItem`. Don't
    //   over-assert on the body.
    //
    // URL + method only (NOT status) — assert `response.ok()` after
    // `await` so a 4xx surfaces the server's actual body instead of
    // a generic listener timeout.
    const editResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v2\/assemblylineitem\/update(?:\?|$)/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const editPanel = await auditTrail.clickEditAssembly();

    // ── Step 6 — Edit description + count, then Save Changes ──────
    //
    // Fill description BEFORE count: the count field is a
    // `dx-number-box` whose value commits on a debounced
    // `calculate-pricelabor` POST. Filling count last means the final
    // panel state has only ONE pending price-labor recalculation
    // outstanding when we click Commit, which keeps the form's
    // `isFormInvalid()` evaluation deterministic.
    await editPanel.fillDescription(editedDescription);
    await editPanel.fillCount(String(editedCount));
    await editPanel.clickCommit();

    const editRawResponse = await editResponse;
    if (!editRawResponse.ok()) {
      const body = await editRawResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyEditAndReTakeoff] Edit POST returned ` +
          `${editRawResponse.status()} ${editRawResponse.statusText()} — ${body}`
      );
    }
    // Response body is the bare-bones `{ id }` echo — see endpoint note.
    const editAck = (await editRawResponse.json()) as { id: string };
    expect(
      editAck.id,
      "Edit POST must echo the SAME id as the seed — `updateAssemblyTakeoff` " +
        "is an in-place mutation, not a delete + recreate."
    ).toBe(seedLineItem.id);

    // Stability gate — the panel auto-closes once `update` resolves.
    await expect(editPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 7 — Verify the edited row in the Audit Trail ─────────
    //
    // Re-open the audit-trail tab so the grid refreshes against the
    // post-edit server state. Same stable-subset check as Step 4, but
    // we now key the row on `editedDescription` (the original library
    // description no longer matches the row's `itemDescription` cell)
    // and assert `count: editedCount` to confirm both edits landed.
    auditTrail = await estimatePage.openAuditTrailTab();
    const expectedAfterEdit: AuditTrailRowExpectation = {
      text: { origin: "Manual", drawingId: "No drawing" },
      numeric: { length: 0, count: editedCount },
    };
    await expect
      .poll(
        async () => auditTrail.rowByDescription(editedDescription).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);
    await assertSingleAuditRowMatches(
      auditTrail,
      editedDescription,
      expectedAfterEdit
    );

    // ── Step 8 — Re-takeoff via the Estimate Assemblies tab ───────
    //
    // The Estimate Assemblies tab lists every assembly already in
    // the estimate. Selecting our edited row and clicking Takeoff
    // commits a NEW assembly line item (fresh parent + children)
    // using the existing assembly's definition as the template,
    // via a fresh `POST /v2/assemblylineitem` (create endpoint —
    // NOT `/replace`).
    const estimateAssembliesTab =
      await estimatePage.openEstimateAssembliesTab();
    await estimateAssembliesTab.selectRowByDescription(editedDescription);

    // Register the create-POST listener for the re-takeoff. Same
    // end-of-path anchor we use everywhere else (`(?:\?|$)`) so the
    // price-labor and replace siblings do not match.
    const reTakeoffResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v2\/assemblylineitem(?:\?|$)/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const reTakeoffPanel = await estimateAssembliesTab.clickTakeoff();

    // The re-takeoff panel comes pre-populated with the edited
    // assembly's count (10) — we overwrite to be explicit about
    // what the test asserts. Mirrors the screenshot attached to
    // HON-38421's ticket.
    await reTakeoffPanel.fillCount(String(reTakeoffCount));
    await reTakeoffPanel.clickCommit();

    const reTakeoffRawResponse = await reTakeoffResponse;
    if (!reTakeoffRawResponse.ok()) {
      const body = await reTakeoffRawResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyEditAndReTakeoff] Re-takeoff POST returned ` +
          `${reTakeoffRawResponse.status()} ${reTakeoffRawResponse.statusText()} — ${body}`
      );
    }
    const reTakeoffLineItem =
      (await reTakeoffRawResponse.json()) as IEstimateLineItem;
    expect(
      reTakeoffLineItem.id,
      "Re-takeoff POST must return a parent line item id distinct from " +
        "the edited seed — the Takeoff flow always creates a fresh line " +
        "item even when the source assembly already exists in the " +
        "estimate."
    ).toBeTruthy();
    expect(reTakeoffLineItem.id).not.toBe(seedLineItem.id);
    stashIdsForCleanup(reTakeoffLineItem);

    // Panel auto-closes once the create succeeds.
    await expect(reTakeoffPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 9 — Verify the audit trail now carries TWO rows ──────
    //
    // After the re-takeoff, the audit-trail grid lists BOTH the
    // edited seed (1 row) AND the freshly committed re-takeoff
    // (1 row), both with the same `itemDescription`. We assert:
    //
    //   - Row count for the description = 2 (the re-takeoff added
    //     a row; the edit mutated the existing one in place).
    //   - BOTH rows reflect count = 10 (the edited seed retained
    //     its new value; the new re-takeoff committed at the same
    //     value).
    //
    // We do NOT field-by-field compare the re-takeoff row against
    // `reTakeoffLineItem`. Reliable per-row identification with
    // duplicate descriptions requires either (a) the row id to be
    // exposed via a `data-test-row-id` attribute (not currently the
    // case) or (b) extending `verifyRowFromBackend` to accept a row
    // selector — both tracked as follow-ups.
    auditTrail = await estimatePage.openAuditTrailTab();
    await expect
      .poll(
        async () => auditTrail.rowByDescription(editedDescription).count(),
        { timeout: 60_000 }
      )
      .toBe(2);
    await assertAllRowsMatchCount(
      auditTrail,
      editedDescription,
      reTakeoffCount
    );
  });
});
