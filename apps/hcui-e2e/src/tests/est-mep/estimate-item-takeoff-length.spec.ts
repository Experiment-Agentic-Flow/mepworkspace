/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-item-takeoff-length.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";

/**
 * HON-38322 — Length-based Estimate Item Takeoff via UI (with pricing,
 * labor, and audit-trail validation).
 *
 * Builds on HON-38253's shared infrastructure (sharedTakeoffEstimate
 * fixture, EstimateItemsTabPage, AuditTrailGridPage,
 * CreateTakeoffItemPanelPage) and exercises the length-based variant of
 * the takeoff flow.
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture. Cleanup (Delete the Estimate line
 * item via API) runs in `afterEach` so it happens even on test failure.
 *
 * UI steps:
 *   2. Double-click the estimate, open the "Estimate Item" tab.
 *   3. Click Create Item, select measure type "length", fill description
 *      + length + price + price unit + labor + labor unit, then Commit.
 *      Mirroring HON-38253's count-based behaviour, the Create + Takeoff
 *      panel's Commit IS the takeoff event — the audit-trail row is
 *      hydrated as part of the create transaction, so no separate
 *      "click Takeoff → enter length → Commit" cycle is needed.
 *   4. Verify the audit-trail grid contains a row whose itemDescription
 *      matches and whose length / price / labor cells reflect what we
 *      typed.
 */

test.describe("Estimate Item Takeoff — length-based (UI)", () => {
  // Same 300 s budget as the count-based scenario; the length flow has
  // identical timing because it runs the same single Create + Commit
  // cycle plus audit-trail hydration — the Create + Takeoff panel
  // commits the line item AND records the takeoff event atomically,
  // so there is no separate "click Takeoff → enter length → Commit"
  // step (see the file-level JSDoc above for the full rationale).
  // The budget mainly covers `goToEstimate`'s 2×90 s dblclick retry
  // window on the first worker use of `sharedTakeoffEstimate`, plus
  // the post-navigation panel/grid interactions.
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Defensive reset at the start of each test — same rationale as the
  // count-based spec (estimate-item-takeoff.spec.ts). The `afterEach` below
  // is the primary reset; the `beforeEach` is belt-and-braces so a
  // future test that throws before assigning these vars cannot inherit
  // a stale id from a previous run.
  test.beforeEach(() => {
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemId && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItem(
          estimateIdForCleanup,
          createdLineItemId
        );
      } catch (e) {
        // Surface the failure so a stale line item doesn't silently
        // accumulate, but don't fail the test result on cleanup alone.
        // `console.error` rather than `console.warn`: CI log
        // dashboards (Bitbucket Pipelines, Jenkins console-log filters,
        // etc.) commonly de-emphasize / collapse warn-level lines by
        // default but surface error-level lines prominently. Cleanup
        // failures are exactly the class of issue that should be
        // highly visible without becoming a test failure — they
        // accrue stale test data over time and only matter in
        // aggregate. Aligned with `estimate-item-takeoff.spec.ts` and
        // `estimate-assembly-takeoff.spec.ts` (suite-wide convention).
        console.error(
          `[EstimateItemTakeoffLength] Failed to delete line item ${createdLineItemId} ` +
            `from estimate ${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("create length-based line item and verify audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    const description = `E2E-LengthItem-${generateRunId()}`;
    const length = "10";
    const price = "20";
    const priceUnit = "100";
    const labor = "2";
    const laborUnit = "50";

    // Step 2 — Land on /all-estimates and double-click the seeded estimate
    // to reach /estimate-takeoff. Same orchestration chain HON-38253
    // documents at length; see estimate-item-takeoff.spec.ts for the full
    // resolver-cancel rationale.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();
    const itemsTab = await estimatePage.openEstimateItemsTab();

    // Step 3 — Click Create Item and fill the length-based form (every
    // field the ticket calls out: description + length + price + price
    // unit + labor + labor unit). Capture the create POST BEFORE clicking
    // Commit so the listener is registered before the request fires
    // (HON-38228 race-prevention pattern).
    //
    // The predicate intentionally matches on URL + method only, NOT on
    // status. Including `resp.status() >= 200 && < 300` here would mean
    // a 4xx response (validation failure, expired bearer, etc.) would
    // never satisfy the predicate, `waitForResponse` would keep waiting
    // for a non-existent successful response, and the test would emit a
    // generic 30 s timeout instead of the actual HTTP error returned by
    // the server. Asserting `response.ok()` AFTER the wait resolves
    // surfaces the real status + body in the failure message. Mirrors
    // the hardening applied in `estimate-item-takeoff.spec.ts`.
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 30_000 }
    );

    const createPanel = await itemsTab.clickCreateItem();
    await createPanel.fillForm({
      description,
      measureType: "length",
      length,
      price,
      priceUnit,
      labor,
      laborUnit,
    });
    await createPanel.clickCommit();

    // Unpack the response in two steps so the intent is legible at a
    // glance: `waitForResponse` resolves to a Playwright `Response`, and
    // `.json()` then resolves the body. Inline `(await (await ...).json())`
    // hides that pipeline and forces a re-read on every review.
    const createResponse = await createLineItemResponse;
    if (!createResponse.ok()) {
      // Capture the body so the test fails with the server's actual error
      // (validation message, auth hint, etc.) rather than a downstream
      // JSON-parse exception when the next line tries to read an
      // error-shaped payload as an `IEstimateLineItem`.
      const body = await createResponse.text().catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateItemTakeoffLength] POST /estimatelineitem/v1/.../components/create returned ` +
          `${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;
    expect(
      created.id,
      "POST /estimatelineitem/v1/{estimateId}/components/create must return a line item id for cleanup"
    ).toBeTruthy();
    createdLineItemId = created.id;

    // The panel auto-closes once the create succeeds — confirm so we
    // never poll the audit-trail grid against stale DOM.
    await expect(createPanel.panel).toBeHidden({ timeout: 15_000 });

    // Step 4 — Verify the audit-trail grid was updated by the Create
    // + Takeoff commit. For length-based items the relevant numeric
    // columns are `length` (instead of `count`), and the price/labor
    // columns now carry the values we typed (instead of backend zeros
    // as in the HON-38253 count-only scenario).
    //
    // Hidden columns and WBS-extended columns are intentionally not
    // verified — same rationale as HON-38253 (see its spec markdown).
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate: a fast pre-check that produces a clearer
    // error if the audit-trail row never surfaces. The full-snapshot
    // poll below would catch this too, but its message would be a
    // giant diff against an empty record.
    await expect
      .poll(
        async () => auditTrail.rowByDescription(description).count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThan(0);

    // Text cells — strings the audit-trail template renders verbatim
    // for the row. The expectations are identical to the count-based
    // scenario EXCEPT `length` is now populated (with the value typed
    // in the create panel) and `count` is empty (length-based items
    // leave the count cell unpopulated).
    const expectedTextCells: Readonly<Record<string, string>> = {
      itemDescription: description,
      catalog: "Estimate Items",
      catalogNumber: "",
      sizeString: "",
      "componentProperties.installationType": "",
      manufacturer: "",
      "componentProperties.material": "",
      "componentProperties.color": "",
      "componentProperties.finish": "",
      drawingId: "No drawing",
      origin: "Manual",
    };

    // Numeric cells (compared via `Number(...)` so we are resilient to
    // grid formatting: locale decimal separators, padded decimals like
    // "10.00" vs "10", and the three-vs-two-decimal labor formatter).
    //
    //   - length            → the length typed in the Create panel.
    //                         The create commit IS the takeoff, so this
    //                         value lands directly on the audit-trail
    //                         row — no separate Takeoff cycle needed.
    //   - priceQuantity     → the Price Unit value typed in the Create panel
    //                         (the audit-trail column stores the raw unit value,
    //                         not a derived length × priceUnit + labor × laborUnit
    //                         quantity).
    //   - laborQuantity     → typed Labor Unit value.
    //   - unitPrice         → typed price (the audit-trail column is
    //                         called `unitPrice`; the panel labels it
    //                         "Price"). Backend computes the rest.
    //   - labor             → typed labor.
    //
    // `count` is intentionally NOT asserted here. For a length-only
    // estimate the audit-trail grid does not render a `count` column
    // in the DOM (DevExtreme omits columns with no data to display in
    // some configurations), so `getCellValuesForRow` would return
    // `null` for every poll iteration — giving an unresolvable timeout
    // rather than a readable diff. The count-based spec
    // (`estimate-item-takeoff.spec.ts`) already covers the `count`
    // column from the other direction (with a real value), so omitting
    // it here does not reduce overall coverage of that column.
    //
    // We deliberately do not hard-code derived columns (`netPrice`,
    // `priceTotal`, `laborTotal`, `discountMultiplier`) here — the
    // backend formula can shift between regions and locale formatting,
    // so we verify the inputs only. A future ticket can extend the
    // snapshot once a canonical formula reference is established.
    const expectedNumericCells: Readonly<Record<string, number>> = {
      length: Number(length),
      priceQuantity: Number(priceUnit),
      laborQuantity: Number(laborUnit),
      unitPrice: Number(price),
      labor: Number(labor),
    };

    const textFields = Object.keys(expectedTextCells);
    const numericFields = Object.keys(expectedNumericCells);
    const allFields = [...textFields, ...numericFields];

    // One snapshot per poll iteration — cheaper than 17 separate
    // `cellOnRow` calls per retry, and `toEqual` produces a diff
    // that pinpoints every mismatched column on failure.
    await expect
      .poll(
        async () => {
          const snapshot = await auditTrail.getCellValuesForRow(
            description,
            allFields
          );
          if (snapshot === null) return null;
          const normalized: Record<string, string | number> = {};
          for (const field of textFields) {
            normalized[field] = snapshot[field];
          }
          for (const field of numericFields) {
            // Empty string → 0 mirrors HON-38253's contract: an empty
            // cell on the length-based row means "no value", which we
            // treat as numeric zero so the diff stays readable.
            normalized[field] = snapshot[field] === "" ? 0 : Number(snapshot[field]);
          }
          return normalized;
        },
        { timeout: 30_000 }
      )
      .toEqual({ ...expectedTextCells, ...expectedNumericCells });
  });
});
