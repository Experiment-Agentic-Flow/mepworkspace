/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-item-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";
import { generateRunId } from "../../utils/run-id";

/**
 * HON-38253 — Estimate Item Takeoff via UI (with audit-trail validation).
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture so subsequent takeoff-type tests can
 * reuse the same Estimate. Step 5 (Delete the Estimate line item via API)
 * runs in `afterEach` so cleanup happens even on test failure.
 *
 * Steps 2-4 are driven through the UI:
 *   2. Double-click the estimate, open the "Estimate Item" tab.
 *   3. Click Create Item, fill description + count + price + price unit +
 *      labor + labor unit, Commit. The commit itself counts as the takeoff
 *      event for the new line item — the audit trail is hydrated as part
 *      of the create transaction, so no separate "click Takeoff → enter
 *      count → Commit" cycle is needed.
 *   4. Verify the audit trail grid contains the expected row + cells,
 *      including the typed price / labor inputs (the derived columns
 *      `netPrice`, `priceTotal`, `laborTotal`, `discountMultiplier` are
 *      intentionally NOT asserted — formula varies by region / locale; see
 *      the assertion block below for the full rationale).
 */

test.describe("Estimate Item Takeoff (UI)", () => {
  // The takeoff workflow is one Commit cycle plus audit-trail hydration.
  // When this test is the first to use the worker-scoped
  // `sharedTakeoffEstimate` fixture in a worker, it also pays the ~60 s
  // estimate-orchestrator saga cost on top. The 300 s budget covers
  // `goToEstimate`'s 2×90 s dblclick retry window (kept to absorb
  // intermittent resolver-cancel races against fresh estimates on dev)
  // plus the post-navigation panel/grid interactions.
  test.setTimeout(300_000);

  /** Captured from the line-item create POST so afterEach can delete it. */
  let createdLineItemId: string | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Reset cleanup state at the START of each test in addition to the end-of-
  // test reset in `afterEach` below. The `afterEach` reset is the primary
  // guard, but a defensive beforeEach makes each test self-contained:
  // a future test added to this describe block that throws before assigning
  // `estimateIdForCleanup` cannot accidentally inherit a stale id from a
  // previous test's run (e.g. if a worker-crash refactor ever drops the
  // afterEach reset, or if a future helper short-circuits the afterEach
  // body before reaching the reset lines). Cheap belt-and-braces against
  // a class of failure modes that produces misleading "already deleted"
  // 404 warnings instead of the actual cleanup error.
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
        //
        // `console.error` rather than `console.warn`: CI log dashboards
        // (Bitbucket Pipelines, Jenkins console-log filters, etc.)
        // commonly de-emphasize / collapse warn-level lines by default
        // but surface error-level lines prominently. Cleanup failures
        // are exactly the class of issue that should be highly visible
        // without becoming a test failure — they accrue stale test
        // data over time and only matter in aggregate. Aligned with
        // `estimate-item-takeoff-length.spec.ts` and
        // `estimate-assembly-takeoff.spec.ts` (suite-wide convention).
        console.error(
          `[EstimateItemTakeoff] Failed to delete line item ${createdLineItemId} ` +
            `from estimate ${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemId = undefined;
    estimateIdForCleanup = undefined;
  });

  test("create line item and verify audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line item if the test throws during navigation (e.g. the
    // /estimate-takeoff resolver cancels, or the dblclick retries are
    // exhausted). The matching `createdLineItemId` is set later, ONLY
    // after the id-truthy assertion passes — see the explanatory
    // comment further down for the second half of this invariant.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    const description = `E2E-LineItem-${generateRunId()}`;
    const initialCount = "5";
    // Pricing / labor inputs — mirror the length-based scenario
    // (`EstimateItemTakeoffLength.spec.ts`) so the count and length tests
    // exercise the same panel surface area. Values are arbitrary but
    // deterministic; the audit-trail assertion below echoes them back.
    const price = "20";
    const priceUnit = "100";
    const labor = "2";
    const laborUnit = "50";

    // Step 2 — Land on `/all-estimates` (the post-login home), wait for
    // the API-seeded estimate row to surface, and double-click it. The
    // grid's `onRowDblClick` dispatches `loadAndSelectEstimate(id)`,
    // which the orchestration effect routes to `/estimate-takeoff` (or
    // `/graphical-takeoff` if the estimate has digital drawings).
    //
    // Why `/all-estimates` and not `/projects` → project dblclick → estimate
    // dblclick:
    //   `/all-estimates` is the natural target of the post-login
    //   `navigateToHome` effect, so by reaching it directly we let the
    //   bootstrap chain (`SessionAcquired` → `loadFeatureFlagsByGroup` →
    //   `loadWbsReferenceData` → `setCustomerForest`) settle here. This
    //   primes `customerForestId` in NgRx state, which the
    //   `WbsNodesResolver` on `/estimate-takeoff` requires — without it,
    //   the resolver's `combineLatest(...).pipe(take(1), filter(...))`
    //   completes silently and Angular cancels the navigation.
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();
    const itemsTab = await estimatePage.openEstimateItemsTab();

    // Step 3 — Click Create Item, fill description + count + price +
    // price unit + labor + labor unit, Commit. Capture the line-item
    // create POST BEFORE clicking Commit so the listener is registered
    // before the request fires (same race-prevention pattern HON-38228
    // introduced for project creation).
    //
    // The predicate intentionally matches on URL + method only, NOT on
    // status. Including `resp.status() >= 200 && < 300` here would mean
    // a 4xx response (validation failure, expired bearer, etc.) would
    // never satisfy the predicate, `waitForResponse` would keep waiting
    // for a non-existent successful response, and the test would emit a
    // generic 30 s timeout instead of the actual HTTP error returned by
    // the server. Asserting `response.ok()` AFTER the wait resolves
    // surfaces the real status + body in the failure message.
    const createLineItemResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/components\/create/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 30_000 }
    );

    const createPanel = await itemsTab.clickCreateItem();
    await createPanel.fillForm({
      description,
      count: initialCount,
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
        `[EstimateItemTakeoff] POST /estimatelineitem/v1/.../components/create returned ` +
          `${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const created = (await createResponse.json()) as IEstimateLineItem;
    expect(
      created.id,
      "POST /estimatelineitem/v1/{estimateId}/components/create must return a line item id for cleanup"
    ).toBeTruthy();
    // `createdLineItemId` is assigned ONLY after the id-truthy assertion
    // passes — that way the `afterEach` cleanup guard
    // (`if (createdLineItemId && estimateIdForCleanup)`) correctly skips
    // the DELETE when the POST returned no id, while still acting on
    // every other failure path (see the `estimateIdForCleanup` setup
    // note at the top of this test).
    createdLineItemId = created.id;

    // The panel auto-closes once the create succeeds — confirm before
    // moving on so the takeoff button isn't hidden behind a stale panel.
    // (This is a stability gate, not a functional assertion — the only
    //  functional verification HON-38253 needs is the audit-trail grid.)
    await expect(createPanel.panel).toBeHidden({ timeout: 15_000 });

    // Step 4 — Verify the audit-trail grid was updated. The Create-Item
    // commit itself emits a takeoff event with the count + price + labor
    // values we entered, so the audit-trail row is already present on
    // this estimate by the time we switch tabs — no explicit "click
    // Takeoff → enter count → Commit" cycle is needed.
    //
    // Verification scope: assert every audit-trail column that is visible
    // by default for the test user's region (NA Electrical) AND whose
    // value is deterministic for this Custom Item — i.e. the typed
    // inputs and the static text cells. Derived columns (`netPrice`,
    // `priceTotal`, `laborTotal`, `discountMultiplier`) are NOT asserted
    // because the backend formula shifts between regions and locale
    // formatting; verifying the inputs is sufficient to cover the
    // takeoff flow and matches the length-based scenario
    // (`EstimateItemTakeoffLength.spec.ts`). We also do NOT assert:
    //   - `metadata.createdDate`  → hidden column (visible: false), needs
    //                               column-picker enablement first.
    //   - WBS-extended columns    → values are per-customer and not
    //                               deterministic across environments.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // Row-existence gate: a fast pre-check that produces a clearer error
    // if the audit-trail row never surfaces. The full-snapshot poll below
    // would catch this too, but its message would be a giant diff against
    // an empty record — the explicit `count > 0` check gives a focused
    // failure message ("no row matched description") at the right moment.
    //
    // Budget note: this poll and the cell-value poll below carry
    // independent 30 s windows, for a combined worst-case wait of 60 s
    // before a failure surfaces — well within the test's 300 s
    // `setTimeout`. The two-stage design is deliberate: the existence
    // gate handles the "row never showed up" case with a readable
    // message, and the cell-value poll handles the "row was here but
    // its cells aren't fully hydrated yet" case (or, post-hardening,
    // the "row briefly disappeared during a transient re-render"
    // case — `getCellValuesForRow` returns null and the poll re-tries).
    // If the row disappears between the two polls and never returns,
    // the cell-value poll times out with `Received: null`; the
    // existence-gate failure message would have been clearer, but this
    // path is rare enough that the simpler two-stage structure is
    // worth keeping.
    await expect
      .poll(
        async () => auditTrail.rowByDescription(description).count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThan(0);

    // Text cells — strings the audit-trail template renders verbatim for
    // the row. `length` is NOT in this block: the CountLengthCellTemplate
    // marks the length cell read-only for count-based items and renders
    // no text. Treating that empty string as text would invite a
    // `Number("") === 0` silent-pass if length ever started rendering
    // numerically; instead we keep `length` in the numeric block below
    // (expected 0) with the same empty-string-to-0 normalization the
    // length-based test uses for its `count` cell. The cross-spec
    // symmetry — count test asserts `length: 0`, length test asserts
    // `count: 0` — makes a structural regression on either column
    // surface immediately in the other test.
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
    // "5.00" vs "5", and three-vs-two-decimal labor formatters).
    //
    //   - count            → typed Count value (mirrors the panel input).
    //   - length           → 0 — the length cell is read-only / empty
    //                        for count-based items; empty → 0 via the
    //                        normalization below.
    //   - priceQuantity    → typed Price Unit value.
    //   - laborQuantity    → typed Labor Unit value.
    //   - unitPrice        → typed Price value (the audit-trail column
    //                        is called `unitPrice`; the panel labels
    //                        it "Price"). Backend computes the rest.
    //   - labor            → typed Labor value.
    //
    // Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
    // `discountMultiplier`) are intentionally omitted — same rationale
    // as the length-based test: the backend formula shifts between
    // regions and locale formatting. A future ticket can extend the
    // snapshot once a canonical formula reference is established.
    //
    // Silent-pass note for `length: 0`: an `""` cell normalised to 0
    // would pass even if the length column disappeared from the grid.
    // `AuditTrailGridPage.getCellValuesForRow` defuses that by
    // returning `null` (not a partial map with an empty length field)
    // when any requested column has zero cells — the poll then retries
    // and a genuine structural regression surfaces as `Received: null`
    // when the timeout elapses. See the JSDoc on `getCellValuesForRow`
    // for the full contract.
    const expectedNumericCells: Readonly<Record<string, number>> = {
      count: Number(initialCount),
      length: 0,
      priceQuantity: Number(priceUnit),
      laborQuantity: Number(laborUnit),
      unitPrice: Number(price),
      labor: Number(labor),
    };

    const textFields = Object.keys(expectedTextCells);
    const numericFields = Object.keys(expectedNumericCells);
    const allFields = [...textFields, ...numericFields];

    // One batched snapshot per poll iteration — `getCellValuesForRow`
    // collapses the multi-column read into one `allInnerTexts()`
    // round-trip per column (vs. one per cell with index-walking
    // helpers), and `toEqual` produces a diff that pinpoints every
    // mismatched column on failure.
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
            // Empty string → 0 mirrors the length-based test's contract:
            // an empty cell on the count-based row (e.g. the read-only
            // `length` cell) means "no value", which we treat as
            // numeric zero so the diff stays readable.
            normalized[field] =
              snapshot[field] === "" ? 0 : Number(snapshot[field]);
          }
          return normalized;
        },
        { timeout: 60_000 }
      )
      .toEqual({ ...expectedTextCells, ...expectedNumericCells });
  });
});
