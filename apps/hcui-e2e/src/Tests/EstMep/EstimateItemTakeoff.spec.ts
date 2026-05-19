/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/EstMep-EstimateItemTakeoff.md
// seed: src/Tests/EstMep/Estimate.seed.spec.ts

import { test, expect } from "../../Fixtures/index";
import type { IEstimateLineItem } from "../../Core/Configuration/types";
import { AllEstimatesPage } from "../../Pages/all-estimates.page";
import { EstimatePage } from "../../Pages/estimate.page";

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
 *   3. Click Create Item, fill description + count, Commit. The commit
 *      itself counts as the takeoff event for the new line item — the
 *      audit trail is hydrated as part of the create transaction, so no
 *      separate "click Takeoff → enter count → Commit" cycle is needed.
 *   4. Verify the audit trail grid contains the expected row + cells.
 */

/**
 * Generate a fresh per-invocation run id so multiple tests in the file
 * never collide on item description. Same construction as HON-38228's
 * CreateProject test (per-call lazy + random suffix) — ensures the
 * description is unique even when two tests run within 1 ms.
 */
function generateRunId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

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
        console.warn(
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

    // Step 3 — Click Create Item, fill description + count, Commit.
    // Capture the line-item create POST BEFORE clicking Commit so the
    // listener is registered before the request fires (same race-prevention
    // pattern HON-38228 introduced for project creation).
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
    await createPanel.fillForm({ description, count: initialCount });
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
    // commit itself emits a takeoff event with the count we entered, so
    // the audit-trail row is already present on this estimate by the
    // time we switch tabs — no explicit "click Takeoff → enter count →
    // Commit" cycle is needed.
    //
    // Verification scope (per HON-38253 review): assert every audit-trail
    // column that is visible by default for the test user's region
    // (NA Electrical) and whose value is deterministic for a count-only
    // Custom Item with `description` + `count=5` and no other fields set.
    // We do NOT assert against:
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

    // Audit-trail column expectations for a count-only Custom Item.
    //
    // Text cells (rendered as plain trimmed strings):
    //   - itemDescription  → exact echo of what we typed
    //   - catalog          → SourceCellTemplate resolves Catalog.Custom +
    //                        !isAssembly → key "EstimateItems" →
    //                        translation "Estimate Items".
    //   - drawingId        → estimate has no drawings → translation
    //                        "No drawing".
    //   - origin           → server-side origin is null/Manual for UI
    //                        commits → lookup display "Manual".
    //   - everything else  → empty (the Create-Item panel only captures
    //                        description + count; all other component
    //                        properties stay at their backend defaults
    //                        of blank/undefined).
    //
    // Numeric cells (compared as `Number(...)` so we are resilient to
    // grid formatting: locale decimal separators, padded decimals like
    // "5.00" vs "5", and three-vs-two-decimal labor formatters):
    //   - count            → 5 (mirrors the panel input).
    //   - priceQuantity    → 1 (backend default for Custom Items — the
    //                        "price per N units" denominator; a count-only
    //                        Custom Item is priced per 1, not per
    //                        `quantity`. Verified against the live grid
    //                        on dev for the NA Electrical test user, whose
    //                        credentials are resolved at runtime from Azure
    //                        Key Vault via the `credentialsKey` env entry —
    //                        no personal account is hard-coded anywhere.)
    //   - laborQuantity    → 1 (same rationale as priceQuantity — labor
    //                        is billed per 1 by default).
    //   - unitPrice        → 0 (no price entered → backend default 0).
    //   - discountMultiplier → 0 (backend default for Custom Items
    //                        without an explicit discount; verified
    //                        against the live grid. Not 1 — the UI
    //                        DiscountMultiplierCellTemplate renders 0
    //                        when no multiplier is set.)
    //   - netPrice         → 0 (unitPrice × discountMultiplier).
    //   - labor            → 0 (no labor entered → backend default 0).
    //   - priceTotal       → 0 (netPrice × count, both 0).
    //   - laborTotal       → 0 (labor × count, both 0).
    //
    // Note: `length` is a text expectation (""). The
    // CountLengthCellTemplate marks the length cell read-only for
    // count-based items and renders no text — `Number("")` would yield
    // 0 and false-positive the assertion, so we keep `length` as a
    // string compare on the empty value.
    //
    // The same `Number("") === 0` false-positive risk applies in
    // principle to every zero-expected numeric column above
    // (`unitPrice`, `discountMultiplier`, `netPrice`, `labor`,
    // `priceTotal`, `laborTotal`): if the column were absent from the
    // grid (feature-flag toggle or template change), an empty string
    // would silently coerce to 0 and pass the assertion. That risk is
    // mitigated by `AuditTrailGridPage.getCellValuesForRow`, which
    // returns `null` (not an empty string) when any requested column
    // has zero cells — the poll then retries, and a genuine structural
    // regression surfaces as `Received: null` once the timeout
    // elapses. See the JSDoc on `getCellValuesForRow` for the full
    // contract.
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
      length: "",
      origin: "Manual",
    };
    const expectedNumericCells: Readonly<Record<string, number>> = {
      count: Number(initialCount),
      priceQuantity: 1,
      laborQuantity: 1,
      unitPrice: 0,
      discountMultiplier: 0,
      netPrice: 0,
      labor: 0,
      priceTotal: 0,
      laborTotal: 0,
    };

    const textFields = Object.keys(expectedTextCells);
    const numericFields = Object.keys(expectedNumericCells);
    const allFields = [...textFields, ...numericFields];

    // One batched snapshot per poll iteration — `getCellValuesForRow`
    // collapses the 21-column read into one `allInnerTexts()` round-trip
    // per column (vs. one per cell with index-walking helpers), and
    // `toEqual` produces a diff that pinpoints every mismatched column
    // on failure.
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
            normalized[field] = Number(snapshot[field]);
          }
          return normalized;
        },
        { timeout: 30_000 }
      )
      .toEqual({ ...expectedTextCells, ...expectedNumericCells });
  });
});
