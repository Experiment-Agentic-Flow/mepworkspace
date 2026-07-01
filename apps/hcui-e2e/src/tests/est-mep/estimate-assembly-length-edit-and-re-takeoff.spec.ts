/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-assembly-length-edit-and-re-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import type { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";

/**
 * HON-38422 — Edit a length-based Trimble assembly takeoff and re-take it
 * off from the Estimate Assemblies tab (with audit-trail validation).
 *
 * Mirrors HON-38421 (`estimate-assembly-edit-and-re-takeoff.spec.ts`) with
 * the measure axis switched from count to length. The assembly under test is
 * `12 x 3" EB Duct Bank` — a length-only assembly whose count input is fully
 * disabled.
 *
 * The v1 create endpoint (`/estimatelineitem/v1/{estimateId}/assemblies/create`)
 * returns `{ header: { id, itemDescription, ... }, components: [...] }` — both
 * seed and re-takeoff use this path. The edit endpoint
 * (`/estimatelineitem/v2/assemblylineitem/update`) returns `{ id }` (flat),
 * the same shape used by the count-based HON-38421 spec.
 *
 * UI steps:
 *   2. Navigate to Estimate detail.
 *   3. Open Assemblies tab → Trimble Assemblies → search → select →
 *      Takeoff → assert length enabled + count disabled → fill length=10
 *      → Commit. Capture seed parent id from response header.id.
 *   4. Open Audit Trail tab → verify: length=10, count=0.
 *   5. Select row → Edit Assembly → fill editedDescription → Commit.
 *      Verify edit response editBody.id === seedLineItem.id.
 *   6. Verify edited row: editedDescription, length=10, count=0.
 *   7. Open Estimate Assemblies tab → select edited row → Takeoff →
 *      fill length=20 → Commit. Capture re-takeoff parent id from header.id.
 *   8. Verify audit trail: 2 rows for editedDescription; lengths=[10,20].
 *   9. (afterEach) Delete all created ids via estimatesApi.deleteLineItems.
 */

interface AuditTrailRowExpectation {
  readonly text: Readonly<Record<string, string>>;
  readonly numeric: Readonly<Record<string, number>>;
}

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
 * Assert that the set of `length` values across every audit-trail row
 * matching `description` equals `expectedLengths` (order-independent).
 * Mirror of assertRowCountsForDescription from HON-38421 with
 * data-test-field switched from "count" to "length".
 *
 * Order-independent comparison, per-row atomic read, and DevExtreme
 * column-fix note all apply here — see assertRowCountsForDescription
 * in estimate-assembly-edit-and-re-takeoff.spec.ts for the full
 * rationale.
 */
async function assertRowLengthsForDescription(
  auditTrail: AuditTrailGridPage,
  description: string,
  expectedLengths: readonly number[]
): Promise<void> {
  const sortedExpected = [...expectedLengths].sort((a, b) => a - b);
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
              length: (
                row.querySelector('[data-test-field="length"]')?.textContent ??
                ""
              ).trim(),
            }))
          );
        const matchingLengths: number[] = [];
        for (const row of rows) {
          if (row.description === description) {
            matchingLengths.push(row.length === "" ? 0 : Number(row.length));
          }
        }
        return matchingLengths.sort((a, b) => a - b);
      },
      { timeout: 60_000 }
    )
    .toEqual(sortedExpected);
}

test.describe("Estimate Assembly Length Edit + Re-Takeoff (UI)", () => {
  test.setTimeout(300_000);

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
        console.error(
          `[EstimateAssemblyLengthEditAndReTakeoff] Failed to delete line items ` +
            `${JSON.stringify(ids)} from estimate ${estimateIdForCleanup}: ` +
            `${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
    lineItemIdsForCleanup = undefined;
    estimateIdForCleanup = undefined;
  });

  /**
   * Drain a v1-create response body (parent + components) into the
   * cleanup set so `afterEach` DELETE covers every id. Throws if called
   * before `beforeEach` initialised the set — mirrors the explicit-failure
   * contract of HON-38421's `stashIdsForCleanup`.
   *
   * The v1 `/assemblies/create` response shape is
   * `{ header: { id, ... }, components: [{ id, ... }, ...] }` — distinct
   * from the v2 `/assemblylineitem` shape HON-38421 parses via the typed
   * `IEstimateLineItem` interface. We therefore accept the narrowed fields
   * we actually use rather than the full interface.
   */
  function stashIdsForCleanup(lineItem: IEstimateLineItem): void {
    if (!lineItemIdsForCleanup) {
      throw new Error(
        "[EstimateAssemblyLengthEditAndReTakeoff] stashIdsForCleanup() called " +
          "before beforeEach initialised the cleanup Set. Did a test " +
          "skip beforeEach?"
      );
    }
    lineItemIdsForCleanup.add(lineItem.id);
    if (lineItem.children) {
      for (const child of lineItem.children) {
        if (child.id) lineItemIdsForCleanup.add(child.id);
      }
    }
  }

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

  test("edit a length assembly takeoff and re-take it off from Estimate Assemblies tab", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // Per-step constants — collected here so reviewers can see the
    // entire test's data shape in one place.
    //
    //   - seedLength / reTakeoffLength: the varying axis of this test.
    //     Different values so the Step 8 assertion distinguishes the two
    //     rows by length alone.
    //   - No count constant needed: the count input is fully disabled
    //     for this assembly type.
    const seedLength = "10";
    const reTakeoffLength = "20";

    // Length-only assembly. Count input is fully disabled for this type.
    const assemblyDescription = '12 x 3" EB Duct Bank';

    // " - Estimate Assembly" suffix mirrors HON-38421 convention:
    // self-documenting in screenshots, ASCII-only, no collision with the
    // library description. The description mutation flips catalog →
    // EstimateAssembly, making the row visible in the Estimate Assemblies tab.
    //
    // Uniqueness note: the base assemblyDescription ('12 x 3" EB Duct Bank')
    // is distinct from HON-38421's ('1 x 15A S/P Switch (1/2" EMT)'), so
    // the two editedDescriptions are disjoint and concurrent runs of both
    // specs against the same shared estimate cannot collide on audit-trail
    // row counts. If this assembly is ever reused in another spec, append
    // a per-run unique suffix (e.g. via runId()) to keep rows isolable.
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
    // TODO(HON-38422): the v1/v2 endpoint split (v1 for create, v2 for
    // update) was discovered via browser Network-tab inspection and is not
    // documented in an authoritative API contract. If the backend team
    // ever migrates the create path to v2 (or introduces v3), these
    // waitForResponse regexes will time out silently. Validate against a
    // formal contract or OpenAPI spec when one becomes available.
    const seedResponsePromise = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const seedTakeoffPanel = await assembliesTab.clickTakeoff();

    // Guards: fail fast if the catalog reclassifies this assembly.
    expect(
      await seedTakeoffPanel.isLengthEnabled(),
      `[EstimateAssemblyLengthEditAndReTakeoff] Length input DISABLED for ` +
        `"${assemblyDescription}" — catalog may have reclassified this entry.`
    ).toBe(true);
    expect(
      await seedTakeoffPanel.isCountEnabled(),
      `[EstimateAssemblyLengthEditAndReTakeoff] Count input unexpectedly ENABLED for ` +
        `"${assemblyDescription}" — catalog may have reclassified as length+count composite.`
    ).toBe(false);

    await seedTakeoffPanel.fillLength(seedLength);
    await seedTakeoffPanel.clickCommit();

    const seedRawResponse = await seedResponsePromise;
    if (!seedRawResponse.ok()) {
      const body = await seedRawResponse.text().catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyLengthEditAndReTakeoff] Seed POST returned ` +
          `${seedRawResponse.status()} ${seedRawResponse.statusText()} - ${body}`
      );
    }

    // v1 response shape: { header: { id, itemDescription, ... }, components: [...] }
    // normaliseLineItemResponse maps both seed and re-takeoff to IEstimateLineItem.
    const seedRaw = await seedRawResponse.json();
    const seedLineItem = normaliseLineItemResponse(
      seedRaw,
      sharedTakeoffEstimate.estimateId
    );

    expect(
      seedLineItem.id,
      `Seed POST must return a parent id. Body: ${JSON.stringify(seedRaw).slice(0, 500)}`
    ).toBeTruthy();
    expect(seedLineItem.itemDescription).toBe(assemblyDescription);

    stashIdsForCleanup(seedLineItem);

    await expect(seedTakeoffPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 4 — Verify seeded row in Audit Trail ─────────────────
    const expectedAfterSeed: AuditTrailRowExpectation = {
      text: { origin: "Manual", drawingId: "No drawing" },
      numeric: { length: Number(seedLength), count: 0 },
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
    await auditTrail.selectRowByDescription(assemblyDescription);

    // Endpoint: POST /estimatelineitem/v2/assemblylineitem/update
    // The edit flow uses v2 (same as HON-38421); only create uses v1.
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
        `[EstimateAssemblyLengthEditAndReTakeoff] Edit POST returned ` +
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
    auditTrail = await estimatePage.openAuditTrailTab();
    const expectedAfterEdit: AuditTrailRowExpectation = {
      text: { origin: "Manual", drawingId: "No drawing" },
      numeric: { length: Number(seedLength), count: 0 },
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

    const reTakeoffResponsePromise = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(
          resp.url()
        ) && resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    const reTakeoffPanel = await estimateAssembliesTab.clickTakeoff();
    await reTakeoffPanel.fillLength(reTakeoffLength);
    await reTakeoffPanel.clickCommit();

    const reTakeoffRawResponse = await reTakeoffResponsePromise;
    if (!reTakeoffRawResponse.ok()) {
      const body = await reTakeoffRawResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyLengthEditAndReTakeoff] Re-takeoff POST returned ` +
          `${reTakeoffRawResponse.status()} ${reTakeoffRawResponse.statusText()} - ${body}`
      );
    }

    // Same v1 response shape as seed — normaliseLineItemResponse maps both.
    const reTakeoffLineItem = normaliseLineItemResponse(
      await reTakeoffRawResponse.json(),
      sharedTakeoffEstimate.estimateId
    );

    expect(
      reTakeoffLineItem.id,
      "Re-takeoff POST must return a new parent id distinct from the seed."
    ).toBeTruthy();
    expect(reTakeoffLineItem.id).not.toBe(seedLineItem.id);
    expect(reTakeoffLineItem.itemDescription).toBe(editedDescription);

    stashIdsForCleanup(reTakeoffLineItem);

    await expect(reTakeoffPanel.panel).toBeHidden({ timeout: 30_000 });

    // ── Step 8 — Verify audit trail has 2 rows with lengths [10, 20]
    auditTrail = await estimatePage.openAuditTrailTab();
    await expect
      .poll(
        async () => auditTrail.rowByDescription(editedDescription).count(),
        { timeout: 60_000 }
      )
      .toBe(2);
    await assertRowLengthsForDescription(
      auditTrail,
      editedDescription,
      [Number(seedLength), Number(reTakeoffLength)]
    );
  });
});
