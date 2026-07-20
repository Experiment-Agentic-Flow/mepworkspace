/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-assembly-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import { assertSingleAuditRowMatches } from "../../utils/audit-trail-assertions";
import { runAssemblyTakeoffFlow } from "../../utils/assembly-takeoff-helpers";

/**
 * HON-38340 — Estimate Assembly Takeoff via UI (with audit-trail validation).
 *
 * Extends HON-38253 (count-based custom item) and HON-38322 (length-based
 * custom item) to cover the **assembly** takeoff path: a length+count
 * Trimble assembly taken off via the Assemblies tab. The Commit dispatches
 * `takeoffCommitted` → `generateLineItem` → `createAssembly` →
 * `POST /estimatelineitem/v1/<estimateId>/assemblies/create`, which returns
 * the persisted assembly as `{ header: EstimateLineItem, components: [] }`
 * whose `header.id` is the parent line item id and whose `components` array
 * carries the per-component line items the saga generated.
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
 *   5. Search for the assembly description; select by description;
 *      click Takeoff.
 *   6. Fill length + count; click Commit. Capture the parent + child
 *      line item ids from the response for cleanup.
 *   7. Verify the audit-trail grid contains the parent assembly row
 *      with the typed length/count, origin, and drawingId values.
 */

test.describe("Estimate Assembly Takeoff (UI)", () => {
  test.setTimeout(300_000);

  test("take off a length+count Trimble assembly and verify audit-trail row", async ({
    page,
    envConfig,
    sharedTakeoffEstimate,
    estimatesApi,
    lineItemCleanup,
  }) => {
    const assemblyName = envConfig.testData.trimbleAssemblyNameLength;
    const length = "10";
    const count = "5";

    const { auditTrail, rowCountBefore, parentDescription } =
      await runAssemblyTakeoffFlow({
        page,
        sharedTakeoffEstimate,
        lineItemCleanup,
        assemblyName,
        length,
        count,
      });

    expect(
      parentDescription,
      "[EstimateAssemblyTakeoff] could not resolve the parent assembly's exact " +
        "description text — the row-existence poll passed but no description cell " +
        "matches `assemblyName` on re-read. This indicates a grid re-render race " +
        "or that the audit-trail cell renders the assembly name with characters " +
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

    await assertSingleAuditRowMatches(auditTrail, parentDescription, {
      text: {
        origin: "Manual",
        drawingId: "No drawing",
      },
      numeric: {
        length: Number(length),
        count: Number(count),
      },
    });

    await lineItemCleanup.deleteAll(estimatesApi);
  });
});
