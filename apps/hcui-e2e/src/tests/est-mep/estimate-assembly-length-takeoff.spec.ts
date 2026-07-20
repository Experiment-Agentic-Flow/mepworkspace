/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-assembly-length-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { assertSingleAuditRowMatches } from "../../utils/audit-trail-assertions";
import { runAssemblyTakeoffFlow } from "../../utils/assembly-takeoff-helpers";

/**
 * HON-38341 — Length-Based Estimate Assembly Takeoff via UI
 * (with audit-trail validation).
 *
 * Extends HON-38340 (length+count assembly) to cover the **length-only**
 * assembly takeoff path. The assembly under test (`12 x 3" EB Duct Bank`)
 * is a length-based Trimble assembly: the count input on the takeoff panel
 * is disabled, so only length is filled before committing.
 *
 * The Commit dispatches the same saga chain as HON-38340:
 * `takeoffCommitted` → `generateLineItem` → `createAssembly` →
 * `POST /estimatelineitem/v1/<estimateId>/assemblies/create`, which returns
 * `{ header: EstimateLineItem, components: [] }` whose `header.id` is the
 * parent line item id and whose `components` array carries the per-component
 * line items the saga generated.
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture. Cleanup (DELETE every line item the
 * commit created) is managed by the `lineItemCleanup` fixture — called
 * explicitly via `deleteAll` on the happy path, and automatically in
 * fixture teardown on failure.
 *
 * UI steps:
 *   2. Double-click the estimate (lands on `/estimate-takeoff`).
 *   3. Open the **Assemblies** tab.
 *   4. Ensure the **Trimble Assemblies** provider is selected.
 *   5. Search for `'12 x 3" EB Duct Bank'`; select by description;
 *      click Takeoff.
 *   6. Fill length (`10`); click Commit. The count input is disabled
 *      for this length-only assembly. Capture the parent + child line
 *      item ids from the response for cleanup.
 *   7. Verify the audit-trail grid contains the parent assembly row
 *      with the typed length, origin, and drawingId values. The count
 *      cell is expected to be empty (normalised to 0) because no count
 *      was entered for a length-only assembly.
 */

test.describe("Estimate Assembly Length Takeoff (UI)", () => {
  // Same 300 s budget as the count / length / length+count scenarios.
  // The assembly takeoff flow has comparable timing because the heavy
  // phases are the same: `goToEstimate`'s 2×90 s dblclick retry window
  // on the first worker use of `sharedTakeoffEstimate`, plus
  // post-navigation tab-switching / search / panel-fill / audit-trail-poll.
  test.setTimeout(300_000);

  test("take off a length-only Trimble assembly and verify audit-trail row", async ({
    page,
    envConfig,
    sharedTakeoffEstimate,
    estimatesApi,
    lineItemCleanup,
  }) => {
    const assemblyName = envConfig.testData.trimbleAssemblyNameDuct;
    const length = "10";

    const { auditTrail, rowCountBefore, parentDescription } =
      await runAssemblyTakeoffFlow({
        page,
        sharedTakeoffEstimate,
        lineItemCleanup,
        assemblyName,
        length,
        // count is intentionally omitted — '12 x 3" EB Duct Bank' is a
        // length-only assembly whose count input is disabled on the panel.
        // The helper skips `fillCount` when `count` is undefined so the
        // disabled input is never interacted with.
      });

    expect(
      parentDescription,
      "[EstimateAssemblyLengthTakeoff] could not resolve the parent assembly's " +
        "exact description text — the row-existence poll passed but no description " +
        "cell matches `assemblyName` on re-read. This indicates a grid re-render " +
        "race or that the audit-trail cell renders the assembly name with characters " +
        "that differ from the search term (typographic quote vs straight, etc.)."
    ).toBeTruthy();

    // Row-count delta — at least one new row (the parent assembly's
    // takeoff event). The audit trail records takeoff EVENTS, not the
    // resulting line-item tree, so a single assembly commit produces a
    // single audit-trail row. Delta-vs-baseline is more robust than an
    // absolute count because worker-scoped estimate reuse means residual
    // rows from a previous cleanup failure are possible.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Assert the parent row's cell values.
    //
    //   - length  → 10 (typed in step 6).
    //   - count   → 0  (empty cell — normalised to 0 — because
    //               '12 x 3" EB Duct Bank' is a length-only assembly
    //               and the count input is disabled on the panel).
    //   - origin  → "Manual" — no graphical takeoff, mirrors
    //               HON-38253 / HON-38322 / HON-38340.
    //   - drawingId → "No drawing" — no drawing linked.
    //
    // Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
    // `discountMultiplier`) and `catalog` are NOT asserted — same
    // rationale as HON-38340 (formula shifts / template-mapping
    // evolution between releases).
    await assertSingleAuditRowMatches(auditTrail, parentDescription, {
      text: {
        origin: "Manual",
        drawingId: "No drawing",
      },
      numeric: {
        length: Number(length),
        count: 0,
      },
    });

    await lineItemCleanup.deleteAll(estimatesApi);
  });
});
