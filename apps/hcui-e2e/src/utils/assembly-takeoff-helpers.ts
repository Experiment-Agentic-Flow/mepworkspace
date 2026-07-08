/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Page } from "@playwright/test";
import { expect, type ISharedTakeoffEstimate, type LineItemCleanupFixture } from "../fixtures/index";
import type { IEstimateLineItem } from "../core/configuration/types";
import { AllEstimatesPage } from "../pages/all-estimates.page";
import { EstimatePage } from "../pages/estimate.page";
import type { AuditTrailGridPage } from "../pages/audit-trail-grid.page";

/**
 * Parameters for {@link runAssemblyTakeoffFlow}.
 *
 * `length` and `count` mirror the panel inputs:
 *   - Supply `length` for a length-based or length+count assembly.
 *   - Supply `count`  for a count-based  or length+count assembly.
 *   - For a length-only assembly (HON-38341) supply only `length`;
 *     `count` must be omitted so the helper does NOT call `fillCount`.
 *   - For a count-only assembly (HON-38342) supply only `count`.
 *   - For a length+count assembly (HON-38340) supply both.
 */
export interface AssemblyTakeoffFlowParams {
  /** Playwright Page belonging to the worker-scoped logged-in context. */
  readonly page: Page;
  /** Worker-scoped seeded estimate (project + estimate ids and names). */
  readonly sharedTakeoffEstimate: ISharedTakeoffEstimate;
  /**
   * Per-test cleanup fixture. The helper calls `setEstimateId` and
   * `stashIds` so the test never has to manage cleanup bookkeeping
   * directly. The caller is responsible for calling `deleteAll` on
   * the happy path (or relying on the fixture's teardown on failure).
   */
  readonly lineItemCleanup: LineItemCleanupFixture;
  /**
   * Exact assembly description to search for and select.
   *
   * Used as both the search term (typed into `#contentSearchInput`)
   * and the selector for `selectResultByDescription` so a catalog
   * reorder fails the test loudly rather than silently switching the
   * seed assembly.
   */
  readonly assemblyName: string;
  /**
   * Length value to type into the panel's length input.
   * Omit for count-only assemblies (HON-38342).
   */
  readonly length?: string;
  /**
   * Count value to type into the panel's count input.
   * Omit for length-only assemblies (HON-38341).
   */
  readonly count?: string;
}

/**
 * Values returned by {@link runAssemblyTakeoffFlow} for use in the
 * post-commit assertions inside the spec.
 */
export interface AssemblyTakeoffFlowResult {
  /** Open audit-trail grid page ready for assertions. */
  readonly auditTrail: AuditTrailGridPage;
  /**
   * Audit-trail row count captured BEFORE the commit so specs can
   * assert a delta (rowCountAfter >= rowCountBefore + 1) rather than
   * an absolute count. Worker-scoped estimate reuse means residual rows
   * from a previous test in the same worker are possible if cleanup
   * failed; delta comparison stays robust against that.
   */
  readonly rowCountBefore: number;
  /**
   * Exact description text of the parent assembly row as read from the
   * audit-trail grid after the commit.
   *
   * Resolved by exact-equality match on `assemblyName` across all
   * description cells. If the grid renders the assembly name with
   * characters that differ from the search term (e.g. typographic
   * quote vs straight quote), this will be the empty string and the
   * caller's `expect(parentDescription).toBeTruthy()` will fail with
   * a targeted message.
   */
  readonly parentDescription: string;
}

/**
 * Shared takeoff flow for all Trimble assembly specs.
 *
 * Encapsulates the common steps shared by HON-38340 (length+count),
 * HON-38341 (length-only), and HON-38342 (count-only):
 *
 *   1. Navigate to `/all-estimates` and wait for the seeded estimate row.
 *   2. Double-click the estimate (lands on `/estimate-takeoff`).
 *   3. Capture the audit-trail row count baseline (temporary tab switch).
 *   4. Open the **Assemblies** tab.
 *   5. Ensure **Trimble Assemblies** is the selected provider.
 *   6. Search for `assemblyName`; select the result via
 *      `selectResultByDescription` (fail loudly on catalog reorder);
 *      click **Takeoff**.
 *   7. Fill `length` if supplied; fill `count` if supplied.
 *   8. Register the `waitForResponse` listener for the assembly create
 *      POST immediately before the Commit click (HON-38228
 *      race-prevention pattern). Registered here — not earlier — so
 *      that search, selectResultByDescription, clickTakeoff, and
 *      fill do not erode the 60 s budget before the commit fires.
 *      The `/assemblies/create` POST is only triggered by the commit
 *      click itself, so registering just before `clickCommit` is
 *      both safe and budget-preserving.
 *   9. Click **Commit**; capture the response; stash parent + child ids
 *      via `lineItemCleanup.stashIds`.
 *  10. Confirm the panel auto-closes.
 *  11. Open the **Audit Trail** tab; resolve the parent row description.
 *
 * Returns `{ auditTrail, rowCountBefore, parentDescription }` so the
 * calling spec can apply its own `assertSingleAuditRowMatches` call with
 * the appropriate field expectations for each assembly type.
 *
 * URL anchor
 *   The `waitForResponse` predicate anchors to
 *   `/estimatelineitem/v1/<estimateId>/assemblies/create` (end-of-path
 *   `(?:\?|$)` guard). Several SIBLING POSTs share the base path
 *   (`calculate-pricelabor`, `update`, `replace`, `replaceAssembly`);
 *   the end-of-path anchor ensures none of those siblings satisfy the
 *   predicate. The `calculate-pricelabor` POST in particular fires
 *   during the debounced fill effect — well before the commit click —
 *   and would resolve the listener with a body lacking `id` if the
 *   anchor were absent.
 *
 * Response normalisation
 *   The v1 endpoint returns `{ header: {...}, components: [...] }`.
 *   The helper normalises to a flat `IEstimateLineItem` shape so the
 *   `lineItemCleanup.stashIds` call is uniform regardless of any
 *   future endpoint version bump.
 */
export async function runAssemblyTakeoffFlow(
  params: AssemblyTakeoffFlowParams
): Promise<AssemblyTakeoffFlowResult> {
  const {
    page,
    sharedTakeoffEstimate,
    lineItemCleanup,
    assemblyName,
    length,
    count,
  } = params;

  // Register the estimate id for cleanup BEFORE any side-effecting UI
  // step so the fixture teardown can delete any line items even if the
  // test throws during navigation.
  lineItemCleanup.setEstimateId(sharedTakeoffEstimate.estimateId);

  // Steps 1–2 — Navigate to /all-estimates and wait for the seeded estimate row,
  // then double-click the estimate to land on /estimate-takeoff.
  const allEstimatesPage = new AllEstimatesPage(page);
  await allEstimatesPage.goto();
  await allEstimatesPage.waitForEstimateRow(sharedTakeoffEstimate.estimateName);
  await allEstimatesPage.goToEstimate(sharedTakeoffEstimate.estimateName);

  const estimatePage = new EstimatePage(page);
  await estimatePage.waitForReady();

  // Step 3 — Capture the audit-trail row count baseline BEFORE the commit
  // so the caller can assert a delta. Opened in a temporary tab switch;
  // `openAssembliesTab()` below switches back immediately.
  const auditTrailBefore = await estimatePage.openAuditTrailTab();
  const rowCountBefore = await auditTrailBefore.itemDescriptionCells.count();

  // Step 4 — Open the Assemblies tab.
  const assembliesTab = await estimatePage.openAssembliesTab();

  // Step 5 — Ensure Trimble Assemblies is the selected provider.
  await assembliesTab.ensureTrimbleAssembliesProvider();

  // Step 6 — Search, select by description (fail loudly on reorder),
  // and open the takeoff panel.
  await assembliesTab.search(assemblyName);
  await assembliesTab.selectResultByDescription(assemblyName);
  const panel = await assembliesTab.clickTakeoff();

  // Step 7 — Fill length and/or count as applicable to the assembly
  // type. The helper only calls the relevant fill methods based on
  // what the caller supplied, so a length-only spec never calls
  // `fillCount` and a count-only spec never calls `fillLength`.
  if (length !== undefined) {
    await panel.fillLength(length);
  }
  if (count !== undefined) {
    await panel.fillCount(count);
  }

  // Step 8 — Register the commit POST listener immediately before the
  // Commit click (HON-38228 race-prevention pattern).
  //
  // Why here and not earlier (e.g. after ensureTrimbleAssembliesProvider):
  //   Playwright's `waitForResponse` timeout starts the instant it is
  //   called — not when the matching request fires. Registering before
  //   search / selectResultByDescription / clickTakeoff / fill would
  //   allow those UI steps to erode the 60 s budget; on a slow CI
  //   agent `selectResultByDescription` alone can poll for 20–30 s.
  //   The `/assemblies/create` POST is only dispatched by the commit
  //   click itself, so registering just before `clickCommit` is the
  //   earliest safe point and keeps the full 60 s available for the
  //   actual network round-trip.
  //
  // Match URL + method only — assert `response.ok()` AFTER the await
  // resolves so a 4xx surfaces the real server payload rather than a
  // generic timeout.
  const commitResponsePromise = page.waitForResponse(
    (resp) =>
      /\/estimatelineitem\/v1\/[^/]+\/assemblies\/create(?:\?|$)/.test(
        resp.url()
      ) && resp.request().method() === "POST",
    { timeout: 60_000 }
  );

  // Step 9 — Click Commit.
  await panel.clickCommit();

  // Unpack the response.
  const createResponse = await commitResponsePromise;
  if (!createResponse.ok()) {
    const body = await createResponse
      .text()
      .catch(() => "<unreadable body>");
    throw new Error(
      `[AssemblyTakeoffFlow] POST /estimatelineitem/v1/<estimateId>/assemblies/create ` +
        `returned ${createResponse.status()} ${createResponse.statusText()} — ${body}`
    );
  }

  const createdRawBody = await createResponse.json();
  // v1 endpoint returns { header: {...}, components: [...] }; normalise
  // to flat IEstimateLineItem shape.
  const created = (
    createdRawBody?.header != null
      ? {
          ...createdRawBody.header,
          children: createdRawBody.components ?? [],
        }
      : createdRawBody
  ) as IEstimateLineItem;

  expect(
    created.id,
    `[AssemblyTakeoffFlow] POST /estimatelineitem/v1/<estimateId>/assemblies/create ` +
      `must return a parent line item id for cleanup. ` +
      `Actual body: ${JSON.stringify(createdRawBody).slice(0, 2000)}`
  ).toBeTruthy();

  // Stash parent + child ids for cleanup.
  lineItemCleanup.stashIds(created);

  // Step 10 — Confirm the panel auto-closes once the create succeeds
  // so subsequent navigation does not race against stale DOM.
  await expect(panel.panel).toBeHidden({ timeout: 30_000 });

  // Step 11 — Open the Audit Trail tab to reflect the post-commit state.
  const auditTrail = await estimatePage.openAuditTrailTab();

  // Row-existence gate: produces a clearer error if the parent row
  // never surfaces than a downstream description-resolution failure.
  await expect
    .poll(
      async () => auditTrail.rowByDescription(assemblyName).count(),
      { timeout: 60_000 }
    )
    .toBeGreaterThan(0);

  // Resolve the parent row's EXACT description text. Uses exact-equality
  // matching so a future assembly rename surfaces as a test failure rather
  // than a silent mismatch. Same resolution logic as HON-38340's inline
  // spec block (see the comment in estimate-assembly-takeoff.spec.ts
  // explaining why substring search was replaced with exact-match here).
  const allDescriptions =
    await auditTrail.itemDescriptionCells.allInnerTexts();
  const parentDescription =
    allDescriptions.map((s) => s.trim()).find((t) => t === assemblyName) ?? "";

  return { auditTrail, rowCountBefore, parentDescription };
}
