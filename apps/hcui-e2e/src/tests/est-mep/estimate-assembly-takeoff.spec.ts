/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// spec: specs/est-mep-estimate-assembly-takeoff.md
// seed: src/tests/est-mep/estimate.seed.spec.ts

import { test, expect } from "../../fixtures/index";
import type { IEstimateLineItem } from "../../core/configuration/types";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { EstimatePage } from "../../pages/estimate.page";

/**
 * HON-38340 — Estimate Assembly Takeoff via UI (with audit-trail validation).
 *
 * Extends HON-38253 (count-based custom item) and HON-38322 (length-based
 * custom item) to cover the **assembly** takeoff path: a length+count
 * Trimble assembly taken off via the Assemblies tab. The Commit dispatches
 * `takeoffCommitted` → `generateLineItem` → `createAssembly` →
 * `POST /estimatelineitem/v2/assemblylineitem`, which returns the
 * persisted assembly as an `EstimateLineItem` whose `children[]` array
 * carries the per-component line items the saga generated.
 *
 * Step 1 (Create Estimate via API) is handled by the worker-scoped
 * `sharedTakeoffEstimate` fixture so subsequent takeoff-type tests can
 * reuse the same Estimate. Cleanup (DELETE every line item the commit
 * created) runs in `afterEach` so it happens even on test failure.
 *
 * UI steps:
 *   2. Double-click the estimate (lands on `/estimate-takeoff`).
 *   3. Open the **Assemblies** tab.
 *   4. Ensure the **Trimble Assemblies** provider is selected.
 *   5. Search for the assembly description; click the first result;
 *      click Takeoff.
 *   6. Fill length + count; click Commit. Capture the parent + child
 *      line item ids from the response for cleanup.
 *   7. Verify the audit-trail grid contains the parent assembly row
 *      with the typed length/count, and that the row count grew by
 *      at least 1 (the parent assembly's takeoff event — children are
 *      generated server-side and appear in the Estimate Items grid,
 *      not the audit trail, which records takeoff EVENTS).
 */

test.describe("Estimate Assembly Takeoff (UI)", () => {
  // Same 300 s budget as the count / length scenarios. The assembly
  // takeoff flow has comparable timing because the heavy phases are the
  // same: `goToEstimate`'s 2×90 s dblclick retry window on the first
  // worker use of `sharedTakeoffEstimate`, plus post-navigation
  // tab-switching / search / panel-fill / audit-trail-poll. The
  // assembly-commit POST is itself a few seconds — well inside the
  // budget.
  test.setTimeout(300_000);

  /**
   * Captured from the assembly create POST so `afterEach` can delete
   * every line item the commit created.
   *
   * Why an array and not a single id
   *   The assembly create response is one `EstimateLineItem` whose
   *   `id` is the PARENT line-item id, and whose `children` array
   *   carries the per-component line items the saga generated. The
   *   takeoff orchestrator's `/delete` saga handles cascade for
   *   already-deleted ids, so bulk-deleting parent + all child ids
   *   is safe even if the parent's delete cascades server-side.
   *   Passing the full set keeps cleanup robust against either
   *   cascade behaviour.
   */
  let createdLineItemIds: readonly string[] | undefined;
  /** Cached for cleanup so we don't have to re-resolve from the fixture. */
  let estimateIdForCleanup: string | undefined;

  // Defensive reset at the start of each test — same rationale as the
  // count / length specs. The `afterEach` is the primary reset; this
  // `beforeEach` is belt-and-braces so a future test that throws before
  // assigning these vars cannot inherit a stale id set from a previous
  // run.
  test.beforeEach(() => {
    createdLineItemIds = undefined;
    estimateIdForCleanup = undefined;
  });

  test.afterEach(async ({ estimatesApi }) => {
    if (createdLineItemIds && createdLineItemIds.length > 0 && estimateIdForCleanup) {
      try {
        await estimatesApi.deleteLineItems(
          estimateIdForCleanup,
          createdLineItemIds
        );
      } catch (e) {
        // Surface the failure so stale line items don't silently
        // accumulate, but don't fail the test result on cleanup alone.
        //
        // `console.error` rather than `console.warn`: CI log dashboards
        // (Bitbucket Pipelines, Jenkins console-log filters, etc.)
        // commonly de-emphasize / collapse warn-level lines by default
        // but surface error-level lines prominently. Cleanup failures
        // are exactly the class of issue that should be highly visible
        // without becoming a test failure — they accrue stale test
        // data over time and only matter in aggregate. Aligned with
        // `estimate-item-takeoff.spec.ts` and
        // `estimate-item-takeoff-length.spec.ts` (suite-wide convention).
        console.error(
          `[EstimateAssemblyTakeoff] Failed to delete line items ` +
            `${JSON.stringify(createdLineItemIds)} from estimate ` +
            `${estimateIdForCleanup}: ${
              e instanceof Error ? e.message : String(e)
            }`
        );
      }
    }
    createdLineItemIds = undefined;
    estimateIdForCleanup = undefined;
  });

  test("take off a length+count Trimble assembly and verify audit-trail row", async ({
    page,
    sharedTakeoffEstimate,
  }) => {
    // Assigned BEFORE any UI step so `afterEach` can still delete the
    // line items if the test throws during navigation (e.g. the
    // /estimate-takeoff resolver cancels, or the dblclick retries are
    // exhausted). `createdLineItemIds` is assigned later, ONLY after
    // the id-truthy assertion passes — same id-set invariant
    // HON-38253 / HON-38322 use.
    estimateIdForCleanup = sharedTakeoffEstimate.estimateId;

    // The assembly under test. Length and count are arbitrary but
    // deterministic — chosen to match the values used in the
    // sibling length spec (length=10) and a small count so the
    // audit-trail row count delta is large enough to assert against
    // without depending on a specific component decomposition.
    const assemblyName = '1 1/2" PVC in Slab - 3 #1 THHN Copper';
    const length = "10";
    const count = "5";

    // Step 2 — Navigate to the Estimate detail page. Same orchestration
    // chain HON-38253 / HON-38322 document at length (resolver-cancel
    // rationale, `customerForestId` priming, etc.).
    const allEstimatesPage = new AllEstimatesPage(page);
    await allEstimatesPage.goto();
    await allEstimatesPage.waitForEstimateRow(
      sharedTakeoffEstimate.estimateName
    );
    await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

    const estimatePage = new EstimatePage(page);
    await estimatePage.waitForReady();

    // Pre-takeoff baseline — Capture the audit-trail row count BEFORE
    // the assembly commit so the post-takeoff assertion (markdown step
    // 7, applied further down) can measure a delta rather than an
    // absolute. Worker-scoped `sharedTakeoffEstimate` could in theory
    // carry residue from a previous test in the same worker if its
    // `afterEach` cleanup failed, so delta-comparison is more robust
    // than asserting "rows after == 1".
    //
    // The grid is opened in a TEMPORARY tab switch so the count read
    // is deterministic — `openAssembliesTab()` below switches back to
    // the Assemblies tab immediately after.
    const auditTrailBefore = await estimatePage.openAuditTrailTab();
    const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

    // Step 3 — Open the Assemblies tab.
    const assembliesTab = await estimatePage.openAssembliesTab();

    // Step 4 — Ensure Trimble Assemblies is the selected provider.
    // See `AssembliesTabPage.ensureTrimbleAssembliesProvider` for the
    // verify-and-correct rationale.
    await assembliesTab.ensureTrimbleAssembliesProvider();

    // Register the commit POST listener BEFORE any UI step that could
    // trigger the request (HON-38228 race-prevention pattern). The
    // actual POST fires from the Commit click later in step 6, but
    // registering here keeps the listener safely ahead of any
    // panel-side network activity that could fire the POST earlier
    // than expected.
    //
    // Match URL + method only — NOT status. Including status in the
    // predicate would mean a 4xx (validation / auth error) never
    // satisfies it and the test emits a generic 30 s timeout instead
    // of the actual HTTP error returned by the server. We assert
    // `response.ok()` AFTER the wait resolves to surface the real
    // status + body in the failure message. Mirrors the hardening
    // applied in `estimate-item-takeoff.spec.ts` /
    // `estimate-item-takeoff-length.spec.ts`.
    //
    // URL anchor — the create endpoint is the bare path
    // `…/v1/<estimateId>/assemblies/create` (POST). The `assembly-takeoff.service.ts`
    // surfaces several SIBLING POSTs (e.g. `calculate-pricelabor`,
    // `update`, `replace`, `replaceAssembly`), and the calculate-pricelabor
    // POST in particular fires from the fillLength/fillCount debounced
    // effect BEFORE the commit click — so a lax anchor could resolve
    // the listener with a price-labor body (`{ unitPrice, unitLabor, ... }`)
    // that lacks an `id`. Anchor explicitly to end-of-path (`?` for query
    // string, or `$` for bare URL) to ensure ONLY the create endpoint
    // satisfies the predicate.
    const commitResponse = page.waitForResponse(
      (resp) =>
        /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(resp.url()) &&
        resp.request().method() === "POST",
      { timeout: 60_000 }
    );

    // Step 5 — Search for the assembly, click the first result, click
    // Takeoff. Each helper internally waits for the relevant readiness
    // signal (spinner overlay retracts; first-row visible + Takeoff
    // button enabled; assembly panel mounts) before returning, so we
    // can chain them without explicit intermediate waits.
    await assembliesTab.search(assemblyName);
    await assembliesTab.selectFirstResult();
    const panel = await assembliesTab.clickTakeoff();

    // Step 6 — Fill length + count. Order matters: length first, then
    // count, so a calculate-price-labor debounced request only fires
    // once (the `calculateAssemblyPriceLabor$` effect uses
    // `debounceTime(100)` to coalesce length+count edits that arrive
    // together — see `assembly-takeoff.effects.ts`).
    await panel.fillLength(length);
    await panel.fillCount(count);

    // Click Commit.
    await panel.clickCommit();

    // Unpack the response in two steps so the intent is legible at a
    // glance: `waitForResponse` resolves to a Playwright `Response`,
    // and `.json()` then resolves the body. Inline
    // `(await (await ...).json())` hides that pipeline and forces a
    // re-read on every review.
    const createResponse = await commitResponse;
    if (!createResponse.ok()) {
      // Capture the body so the test fails with the server's actual
      // error (validation message, auth hint, etc.) rather than a
      // downstream JSON-parse exception when the next line tries to
      // read an error-shaped payload as an `IEstimateLineItem`.
      const body = await createResponse
        .text()
        .catch(() => "<unreadable body>");
      throw new Error(
        `[EstimateAssemblyTakeoff] POST /estimatelineitem/v1/<estimateId>/assemblies/create returned ` +
          `${createResponse.status()} ${createResponse.statusText()} — ${body}`
      );
    }
    const createdRawBody = await createResponse.json();
    // v1 endpoint returns { header: {...}, components: [...] }; normalise to flat shape.
    const created = (
      createdRawBody?.header != null
        ? { ...createdRawBody.header, children: createdRawBody.components ?? [] }
        : createdRawBody
    ) as IEstimateLineItem;
    expect(
      created.id,
      `POST /estimatelineitem/v1/<estimateId>/assemblies/create must return a parent line item id for cleanup. Actual body: ${JSON.stringify(
        createdRawBody
      ).slice(0, 2000)}`
    ).toBeTruthy();

    // Pull the child ids if the saga returned them inline. The
    // `IEstimateLineItem` interface keeps the wire shape open-ended
    // via its `[key: string]: unknown` index signature, so we narrow
    // explicitly here rather than typing the response. If a future
    // server change shifts the children to a separate fetch (e.g.
    // `GET /v2/assemblylineitem/records/get-assembly-contents`),
    // this block emits no child ids and the orchestrator's cascade
    // delete covers them — degrades gracefully.
    const childItems = Array.isArray(created.children)
      ? (created.children as readonly { id?: unknown }[])
      : [];
    const childIds = childItems
      .map((c) => (typeof c.id === "string" ? c.id : null))
      .filter((id): id is string => id !== null);

    // `createdLineItemIds` is assigned ONLY after the id-truthy
    // assertion passes — that way the `afterEach` cleanup guard
    // (`if (createdLineItemIds && ...)`) correctly skips the DELETE
    // when the POST returned no parent id, while still acting on
    // every other failure path. Includes the parent id first so a
    // partial bulk-delete (if the orchestrator processes serially)
    // removes the parent — which would cascade to children
    // server-side — before the child ids are individually attempted.
    createdLineItemIds = [created.id, ...childIds];

    // Stability gate (still part of JSDoc step 6 — commit) — confirm
    // the panel auto-closes once the create succeeds, so subsequent
    // navigation does not race against stale DOM. The assembly takeoff
    // panel auto-closes on `takeoffFinished$` (see
    // `AssemblyTakeoffSearchComponent`).
    await expect(panel.panel).toBeHidden({ timeout: 30_000 });

    // Step 7 — Verify the audit-trail grid. Open the tab to refresh
    // the grid against the post-commit server state.
    const auditTrail = await estimatePage.openAuditTrailTab();

    // The parent assembly row is rendered with the library
    // assembly's name as its description (see `generateLineItem$`
    // in `assembly-takeoff.effects.ts`: `itemDescription = ` +
    // `coreTakeoff.description` for non-Designation assemblies).
    // Use the search term as the expected description — the
    // search by `name` returns rows whose `name` cell matches,
    // and the first row's name IS what the audit trail shows.
    //
    // Substring match via `rowByDescription` is the resilient
    // choice here: the assembly name might render with subtly
    // different whitespace or quote characters when piped through
    // i18n / DevExtreme cell templates, but the distinctive
    // prefix `1 1/2"` is unique to this assembly in the seeded
    // estimate.
    //
    // Row-existence gate: a fast pre-check that produces a
    // clearer error if the parent row never surfaces.
    await expect
      .poll(
        async () => auditTrail.rowByDescription(assemblyName).count(),
        { timeout: 60_000 }
      )
      .toBeGreaterThan(0);

    // Row-count delta — at least one new row (the parent assembly's
    // takeoff event). The audit trail records takeoff EVENTS, not the
    // resulting line-item tree, so a single assembly commit produces a
    // single audit-trail row regardless of how many child component
    // line items the saga generates server-side. The child components
    // surface in the regular Estimate Items grid (under the parent
    // assembly), not here. We still assert a delta — and not just
    // "row-by-description exists" — because the row-existence poll
    // could in theory be satisfied by a stale row left over from a
    // previous run in the same worker if cleanup ever fails; the
    // delta-vs-baseline gate proves THIS commit added a row.
    await expect
      .poll(
        async () => auditTrail.itemDescriptionCells.count(),
        { timeout: 30_000 }
      )
      .toBeGreaterThanOrEqual(rowCountBefore + 1);

    // Resolve the PARENT row's exact description text.
    //
    // The row-existence poll above already proved `assemblyName` matches
    // a description cell under Playwright's `filter({ hasText })`
    // substring semantics. Since the audit trail records takeoff EVENTS
    // (one row per commit) — NOT the resulting line-item tree — at most
    // ONE row in the audit trail carries the assembly's name. We
    // therefore look for an exact-equality match on `assemblyName`
    // rather than searching by a hard-coded substring (e.g. `"1 1/2"`):
    //
    //   - The previous longest-match-by-substring approach was added
    //     defensively against children appearing in the audit trail; we
    //     have since confirmed children only surface in the Estimate
    //     Items grid, so the defence has no work to do.
    //   - A hard-coded substring de-couples the resolver from
    //     `assemblyName`. If the assembly under test ever changes, a
    //     stale `"1 1/2"` filter could silently match an unrelated row
    //     (or no row) without a compile-time signal.
    //
    // If the cell text differs from `assemblyName` (e.g. typographic
    // quote substitution by an i18n pipe), `find` returns undefined and
    // `parentDescription` becomes "" — `toBeTruthy()` fails with the
    // clear message below. The row-existence poll would have caught
    // that earlier in practice (the substring match would also have
    // failed), so reaching this branch indicates a transient re-render
    // race between the two reads, not a stable mismatch.
    const allDescriptions =
      await auditTrail.itemDescriptionCells.allInnerTexts();
    const parentDescription =
      allDescriptions.map((s) => s.trim()).find((t) => t === assemblyName) ??
      "";
    expect(
      parentDescription,
      "[EstimateAssemblyTakeoff] could not resolve the parent assembly's exact description text — the row-existence poll above passed but no description cell matches `assemblyName` on re-read. This indicates a grid re-render race between the poll and this read, or that the audit-trail cell renders the assembly name with characters that differ from the search term (typographic quote vs straight, em-dash vs hyphen, etc.)."
    ).toBeTruthy();

    // Numeric cells (compared via `Number(...)` so we are resilient
    // to grid formatting: locale decimal separators, padded decimals
    // like "10.00" vs "10", and three-vs-two-decimal labor
    // formatters).
    //
    //   - length  → the length typed in step 10. The parent
    //               assembly row carries the assembly-level length.
    //   - count   → the count typed in step 11. The parent
    //               assembly row carries the assembly-level count.
    //   - origin  → "Manual" — no graphical takeoff was performed,
    //               mirrors HON-38253 / HON-38322.
    //
    // Derived columns (`netPrice`, `priceTotal`, `laborTotal`,
    // `discountMultiplier`) are NOT asserted — same rationale as
    // HON-38253 / HON-38322 (formula shifts between regions /
    // locale formatting).
    //
    // `catalog` is also NOT hard-coded here. The audit-trail's
    // catalog cell rendering for an assembly row depends on the
    // provider's `providerKey` ("Assemblies"), which then routes
    // through the audit-trail's catalog cell template. The
    // user-visible value can shift between releases as the
    // template's mapping evolves; verifying length / count / origin
    // covers the takeoff flow without coupling to that mapping.
    const expectedTextCells: Readonly<Record<string, string>> = {
      origin: "Manual",
      drawingId: "No drawing",
    };
    const expectedNumericCells: Readonly<Record<string, number>> = {
      length: Number(length),
      count: Number(count),
    };

    const textFields = Object.keys(expectedTextCells);
    const numericFields = Object.keys(expectedNumericCells);
    const allFields = [...textFields, ...numericFields];

    // One batched snapshot per poll iteration — same shape as
    // HON-38253 / HON-38322's audit-trail polls.
    await expect
      .poll(
        async () => {
          const snapshot = await auditTrail.getCellValuesForRow(
            parentDescription,
            allFields
          );
          if (snapshot === null) return null;
          const normalized: Record<string, string | number> = {};
          for (const field of textFields) {
            normalized[field] = snapshot[field];
          }
          for (const field of numericFields) {
            // Empty string → 0 mirrors HON-38253 / HON-38322 — an
            // empty numeric cell means "no value", which we treat
            // as numeric zero so the diff stays readable.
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
