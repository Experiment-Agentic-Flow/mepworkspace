/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-assembly-length-and-count-edit-and-re-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import {
  assertRowFieldValuesForDescription,
  assertRowTextValuesForDescription,
  assertSingleAuditRowMatches,
  type AuditTrailRowExpectation,
} from "../../utils/audit-trail-assertions";

/**
 * HON-38423 — Edit a length+count composite Trimble assembly takeoff and
 * re-take it off from the Estimate Assemblies tab (with audit-trail
 * validation).
 *
 * Mirrors HON-38421 (`estimate-assembly-edit-and-re-takeoff.spec.ts`,
 * count-only) and HON-38422
 * (`estimate-assembly-length-edit-and-re-takeoff.spec.ts`, length-only)
 * but uses a **length+count composite** assembly where BOTH the length
 * and count inputs are enabled simultaneously.
 *
 * The assembly under test is `1 1/2" PVC in Slab - 3 #1 THHN Copper` —
 * a composite assembly whose length and count inputs are both active.
 *
 * The v1 create endpoint (`/estimatelineitem/v1/{estimateId}/assemblies/create`)
 * returns `{ header: { id, itemDescription, ... }, components: [...] }` —
 * both seed and re-takeoff use this path. The edit endpoint
 * (`/estimatelineitem/v2/assemblylineitem/update`) returns `{ id }` (flat),
 * the same shape used by HON-38421 and HON-38422.
 *
 * UI steps:
 *   2. Navigate to Estimate detail.
 *   3. Open Assemblies tab → Trimble Assemblies → search → select →
 *      Takeoff → assert length enabled + count enabled → fill length=10
 *      AND count=5 → Commit. Capture seed parent id from response header.id.
 *   4. Open Audit Trail tab → verify: length=10, count=5.
 *   5. Select row → Edit Assembly → fill editedDescription → Commit.
 *      Verify edit response editBody.id === seedLineItem.id.
 *   6. Verify edited row: editedDescription, length=10, count=5.
 *   7. Open Estimate Assemblies tab → select edited row → Takeoff →
 *      fill length=20 AND count=10 → Commit. Capture re-takeoff parent
 *      id from header.id.
 *   8. Verify audit trail: 2 rows for editedDescription;
 *      lengths=[10,20] AND counts=[5,10] (both order-independent).
 *   9. Delete all created ids via estimatesApi.deleteLineItems (happy path).
 */

/**
 * Map a v1 `/assemblies/create` response body to `IEstimateLineItem`.
 * v1 shape: `{ header: { id, itemDescription, ... }, components: [...] }`.
 * Used for both seed and re-takeoff responses to keep the two call sites
 * in sync.
 */
function normaliseLineItemResponse(
  raw: {
    header?: { id?: string; itemDescription?: string };
    components?: readonly { id?: string }[];
  },
  estimateId: string
): IEstimateLineItem {
  return {
    id: raw.header?.id ?? "",
    estimateId,
    itemDescription: raw.header?.itemDescription,
    children: (raw.components ?? []).map((c) => ({
      id: c.id ?? "",
      estimateId,
    })),
  };
}

test.describe("Estimate Assembly Length + Count Edit + Re-Takeoff (UI)", () => {
  test.setTimeout(300_000);

  test("edit a length+count assembly takeoff and re-take it off from Estimate Assemblies tab", async ({
    page,
    sharedTakeoffEstimate,
    estimatesApi,
    lineItemCleanup,
  }) => {
    // Assigned before any side-effects so fixture teardown can still
    // delete even if the seed below fails partway through.
    lineItemCleanup.setEstimateId(sharedTakeoffEstimate.estimateId);

    // Per-step constants — collected here so reviewers can see the
    // entire test's data shape in one place.
    //
    //   - seedLength / reTakeoffLength: the length axis of this test.
    //   - seedCount / reTakeoffCount: the count axis of this test.
    //   - Both pairs use different values so the Step 8 assertion can
    //     distinguish the two audit-trail rows by each dimension alone.
    const seedLength = "10";
    const reTakeoffLength = "20";
    const seedCount = 5;
    const reTakeoffCount = 10;

    // Length+count composite assembly. Both length and count inputs are
    // enabled for this assembly type.
    const assemblyDescription = '1 1/2" PVC in Slab - 3 #1 THHN Copper';

    // " - Estimate Assembly" suffix mirrors HON-38421/38422 convention:
    // self-documenting in screenshots, ASCII-only, no collision with the
    // library description. The description mutation flips catalog →
    // EstimateAssembly, making the row visible in the Estimate Assemblies tab.
    //
    // Uniqueness note: the base assemblyDescription is distinct from
    // HON-38421's ('1 x 15A S/P Switch (1/2" EMT)') and HON-38422's
    // ('12 x 3" EB Duct Bank'), so concurrent runs of all three specs
    // against the same shared estimate cannot collide on audit-trail
    // row counts.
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

    // ── Step 3 — Seed via the Assemblies tab ──────────────────────
    const assembliesTab = await estimatePage.openAssembliesTab();
    await assembliesTab.ensureTrimbleAssembliesProvider();
    await assembliesTab.search(assemblyDescription);
    await assembliesTab.selectResultByDescription(assemblyDescription);

    // HON-38228 pattern: register listener BEFORE clickTakeoff.
    //
    // Endpoint: POST /estimatelineitem/v1/{estimateId}/assemblies/create
    // TODO(HON-38423): the v1/v2 endpoint split (v1 for create, v2 for
    // update) was discovered via browser Network-tab inspection and is not
    // documented in an authoritative API contract. If the backend team
    // ever migrates the create path to v2 (or introduces v3), these
    // waitForResponse regexes will time out silently. Validate against a
    // formal contract or OpenAPI spec when one becomes available.
    // The `(?:\?|$)` anchor prevents matching sibling paths sharing the
    // `/assemblies/` prefix.
    const seedResponsePromise = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const seedTakeoffPanel = await assembliesTab.clickTakeoff();

    // Guards: fail fast if the catalog reclassifies this assembly.
    // For a length+count composite BOTH inputs must be enabled —
    // the inverse of HON-38422 (count disabled) and HON-38421 (length
    // disabled by implication of count-only type).
    expect(
      await seedTakeoffPanel.isLengthEnabled(),
      `[EstimateAssemblyLengthAndCountEditAndReTakeoff] Length input DISABLED for ` +
        `"${assemblyDescription}" — catalog may have reclassified this entry as count-only.`
    ).toBe(true);
    expect(
      await seedTakeoffPanel.isCountEnabled(),
      `[EstimateAssemblyLengthAndCountEditAndReTakeoff] Count input DISABLED for ` +
        `"${assemblyDescription}" — catalog may have reclassified this entry as length-only.`
    ).toBe(true);

    await seedTakeoffPanel.fillLength(seedLength);
    await seedTakeoffPanel.fillCount(String(seedCount));
    await seedTakeoffPanel.clickCommit();

    const seedRawResponse = await seedResponsePromise;
    if (!seedRawResponse.ok()) {
      const body = await seedRawResponse.text().catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyLengthAndCountEditAndReTakeoff] Seed POST returned ` +
          `${seedRawResponse.status()} ${seedRawResponse.statusText()} - ${body}`
      );
    }

    // v1 response shape: { header: { id, itemDescription, ... }, components: [...] }
    const seedRaw = await seedRawResponse.json();
    const seedLineItem = normaliseLineItemResponse(
      seedRaw,
      sharedTakeoffEstimate.estimateId
    );

    lineItemCleanup.stashIds(seedLineItem);
    expect(
      seedLineItem.id,
      `Seed POST must return a parent id. Body: ${JSON.stringify(seedRaw).slice(0, 500)}`
    ).toBeTruthy();
    expect(seedLineItem.itemDescription).toBe(assemblyDescription);

    await expect(seedTakeoffPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 4 — Verify seeded row in Audit Trail ─────────────────
    const expectedAfterSeed: AuditTrailRowExpectation = {
      text: { origin: "Manual", drawingId: "No drawing" },
      numeric: { length: Number(seedLength), count: seedCount },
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

    // ── Step 5 — Edit description only (catalog flip requirement) ──
    //
    // Why description-only (length and count intentionally untouched)
    //   The description mutation flips the assembly's catalog from
    //   `TrimbleAssemblies` to `EstimateAssembly`, which is the
    //   prerequisite for Step 7's Estimate Assemblies tab to surface
    //   the row (the tab filters on `catalog === EstimateAssembly`).
    //   Leaving both length and count at their seed values lets Step 6
    //   prove the edit was description-scoped — the row MUST still show
    //   length=10 and count=5 after the edit. If either numeric field
    //   changed here we could not distinguish an edit-induced mutation
    //   from the re-takeoff's new values in Step 8's dual-axis check.
    await auditTrail.selectRowByDescription(assemblyDescription);

    // Endpoint: POST /estimatelineitem/v2/assemblylineitem/update
    // The edit flow uses v2 (same as HON-38421 and HON-38422);
    // only create uses v1.
    const editResponsePromise = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v2\/assemblylineitem\/update(?:\?|$)/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const editPanel = await auditTrail.clickEditAssembly();
    await editPanel.fillDescription(editedDescription);
    await editPanel.clickCommit();

    const editRawResponse = await editResponsePromise;
    if (!editRawResponse.ok()) {
      const body = await editRawResponse.text().catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyLengthAndCountEditAndReTakeoff] Edit POST returned ` +
          `${editRawResponse.status()} ${editRawResponse.statusText()} - ${body}`
      );
    }

    // v2 /assemblylineitem/update echoes { id } only (in-place mutation).
    const editBody = (await editRawResponse.json()) as { id?: string };
    expect(
      editBody.id,
      "Edit POST must echo the SAME id as the seed (in-place mutation)."
    ).toBe(seedLineItem.id);

    await expect(editPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 6 — Verify edited row in Audit Trail ─────────────────
    //
    // Both length (10) and count (5) must match their seed values —
    // the edit was description-only, so neither numeric dimension
    // should have changed. If either value differs here we have either
    // (a) accidentally mutated a numeric field in Step 5, or (b) a
    // server regression in `updateAssemblyTakeoff` clobbering fields
    // that were not part of the edit payload.
    auditTrail = await estimatePage.openAuditTrailTab();
    const expectedAfterEdit: AuditTrailRowExpectation = {
      text: { origin: "Manual", drawingId: "No drawing" },
      numeric: { length: Number(seedLength), count: seedCount },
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

    // ── Step 7 — Re-takeoff via Estimate Assemblies tab ───────────
    const estimateAssembliesTab =
      await estimatePage.openEstimateAssembliesTab();
    await estimateAssembliesTab.selectRowByDescription(editedDescription);

    // Register the create-POST listener for the re-takeoff — same
    // v1 endpoint as the seed (see Step 3 listener comment above).
    const reTakeoffResponsePromise = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const reTakeoffPanel = await estimateAssembliesTab.clickTakeoff();

    // The re-takeoff panel comes pre-populated with the edited assembly's
    // current length and count (both still at their seed values because
    // Step 5's edit was description-only). Overwrite both fields so the
    // Step 8 audit-trail assertion can distinguish the two rows by both
    // dimensions.
    await reTakeoffPanel.fillLength(reTakeoffLength);
    await reTakeoffPanel.fillCount(String(reTakeoffCount));
    await reTakeoffPanel.clickCommit();

    const reTakeoffRawResponse = await reTakeoffResponsePromise;
    if (!reTakeoffRawResponse.ok()) {
      const body = await reTakeoffRawResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyLengthAndCountEditAndReTakeoff] Re-takeoff POST returned ` +
          `${reTakeoffRawResponse.status()} ${reTakeoffRawResponse.statusText()} - ${body}`
      );
    }

    // Same v1 response shape as seed — normaliseLineItemResponse maps both.
    const reTakeoffLineItem = normaliseLineItemResponse(
      await reTakeoffRawResponse.json(),
      sharedTakeoffEstimate.estimateId
    );

    lineItemCleanup.stashIds(reTakeoffLineItem);
    expect(
      reTakeoffLineItem.id,
      "Re-takeoff POST must return a new parent id distinct from the seed."
    ).toBeTruthy();
    expect(reTakeoffLineItem.id).not.toBe(seedLineItem.id);
    expect(reTakeoffLineItem.itemDescription).toBe(editedDescription);

    await expect(reTakeoffPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 8 — Verify audit trail has 2 rows with lengths [10,20] and counts [5,10]
    auditTrail = await estimatePage.openAuditTrailTab();
    await expect
      .poll(
        async () => auditTrail.rowByDescription(editedDescription).count(),
        { timeout: 60_000 }
      )
      .toBe(2);

    // Assert the length axis across both rows (order-independent).
    await assertRowFieldValuesForDescription(auditTrail, editedDescription, "length", [
      Number(seedLength),
      Number(reTakeoffLength),
    ]);

    // Assert the count axis across both rows (order-independent).
    await assertRowFieldValuesForDescription(auditTrail, editedDescription, "count", [
      seedCount,
      reTakeoffCount,
    ]);

    // Assert the text fields across both rows (order-independent).
    await assertRowTextValuesForDescription(auditTrail, editedDescription, "origin", [
      "Manual",
      "Manual",
    ]);
    await assertRowTextValuesForDescription(auditTrail, editedDescription, "drawingId", [
      "No drawing",
      "No drawing",
    ]);

    // ── Step 9 — Clean up created line items ─────────────────────
    // Happy-path explicit delete; the lineItemCleanup fixture will also
    // attempt this in teardown if the test fails before reaching here.
    await lineItemCleanup.deleteAll(estimatesApi);
  });
});
