/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-assembly-count-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { assertSingleAuditRowMatches } from "../../utils/audit-trail-assertions";
import { runAssemblyTakeoffFlow } from "../../utils/assembly-takeoff-helpers";

/**
 * HON-38342 — Count-Based Estimate Assembly Takeoff via UI
 * (with audit-trail validation).
 *
 * Extends HON-38340 (length+count assembly) and HON-38341 (length-only
 * assembly) to cover the **count-only** assembly takeoff path. The
 * assembly under test (`1 x 15A S/P Switch (1/2" EMT)`) is a count-based
 * Trimble assembly: the length input on the takeoff panel is disabled,
 * so only count is filled before committing.
 *
 * The Commit dispatches the same saga chain as HON-38340 / HON-38341:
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
 *   5. Search for `'1 x 15A S/P Switch (1/2" EMT)'`; select by description;
 *      click Takeoff.
 *   6. Fill count (`5`); click Commit. The length input is disabled for
 *      this count-only assembly. Capture the parent + child line item ids
 *      from the response for cleanup.
 *   7. Verify the audit-trail grid contains the parent assembly row with
 *      the typed count, origin, and drawingId values. The length cell is
 *      expected to be empty (normalised to 0) because no length was entered
 *      for a count-only assembly.
 */

test.describe("Estimate Assembly Count Takeoff (UI)", () => {
  // Same 300 s budget as the length / length+count scenarios.
  // The assembly takeoff flow has comparable timing because the heavy
  // phases are the same: `goToEstimate`'s 2×90 s dblclick retry window
  // on the first worker use of `sharedTakeoffEstimate`, plus
  // post-navigation tab-switching / search / panel-fill / audit-trail-poll.
  test.setTimeout(300_000);

  test("take off a count-only Trimble assembly and verify audit-trail row", async ({
    page,
    envConfig,
    sharedTakeoffEstimate,
    estimatesApi,
    lineItemCleanup,
  }) => {
    const assemblyName = envConfig.testData.trimbleAssemblyNameCount;
    const count = "5";

    const { auditTrail, rowCountBefore, parentDescription } =
      await runAssemblyTakeoffFlow({
        page,
        sharedTakeoffEstimate,
        lineItemCleanup,
        assemblyName,
        count,
        // length is intentionally omitted — '1 x 15A S/P Switch (1/2" EMT)'
        // is a count-only assembly whose length input is disabled on the panel.
        // The helper skips `fillLength` when `length` is undefined so the
        // disabled input is never interacted with.
      });

    expect(
      parentDescription,
      "[EstimateAssemblyCountTakeoff] could not resolve the parent assembly's " +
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
    //   - length  → 0  (empty cell — normalised to 0 — because
    //               '1 x 15A S/P Switch (1/2" EMT)' is a count-only
    //               assembly and the length input is disabled on the panel).
    //   - count   → 5  (typed in step 6).
    //   - origin  → "Manual" — no graphical takeoff, mirrors
    //               HON-38253 / HON-38322 / HON-38340 / HON-38341.
    //   - drawingId → "No drawing" — no drawing linked.
    //
    // Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
    // `discountMultiplier`) and `catalog` are NOT asserted — same
    // rationale as HON-38340 / HON-38341 (formula shifts / template-mapping
    // evolution between releases).
    await assertSingleAuditRowMatches(auditTrail, parentDescription, {
      text: {
        origin: "Manual",
        drawingId: "No drawing",
      },
      numeric: {
        length: 0,
        count: Number(count),
      },
    });

    await lineItemCleanup.deleteAll(estimatesApi);
  });
});
