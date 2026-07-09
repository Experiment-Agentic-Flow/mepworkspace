/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as path from "path";
import { type Page, type TestInfo } from "@playwright/test";
import { AllEstimatesPage } from "../pages/all-estimates.page";

// ─── Public Types ────────────────────────────────────────────────────────────

/** Phase at which recovery runs (kept for legacy `IUiRecoveryOptions`). */
type RecoveryPhase = "before" | "after";

export interface IUiRecoveryOptions {
  phase: RecoveryPhase;
  testLabel: string;
}

/**
 * Coarse classification of a test. Drives the recovery strategy:
 *   "graphical" — canvas-based takeoff via /graphical-takeoff route.
 *   "standard"  — grid-based takeoff via /estimate-takeoff route.
 */
export type TestProfile = "graphical" | "standard";

// ─── Spinner / Overlay Budgets ───────────────────────────────────────────────

/**
 * Tiered wait budgets for each overlay type.
 *
 * `mepSpinnerBackground` is **10 s** — reduced from 20 s to enforce a
 * fail-fast drop-out. If the canvas tile-renderer spinner has not settled
 * within 10 s, we treat it as stuck and apply a DOM poison-pill purge
 * (see `settleGlobalBusyOverlays`) rather than waiting passively.
 * The hard navigate that follows collapses any remaining state anyway.
 *
 * All waits are still best-effort: the DOM purge fallback + navigation
 * guarantee forward progress regardless of spinner state.
 */
const SPINNER_BUDGETS = {
  dxLoadPanel: 10_000,
  mepSpinnerBackground: 10_000,
  connectionInterrupted: 10_000,
} as const;

// ─── Test Profile Detection ───────────────────────────────────────────────────

/**
 * Derives the test profile from `testInfo` using two independent signals:
 *
 *   1. **Playwright `@graphical` tag** — explicit opt-in via
 *      `test.describe("…", { tag: "@graphical" }, …)` or the individual
 *      `test("…", { tag: "@graphical" }, …)` call. Takes priority over
 *      the file-name heuristic so a non-graphical spec in a `graphical-`
 *      named file can opt out by tagging `@standard`.
 *
 *   2. **File-name prefix heuristic** — any spec whose filename begins
 *      with `graphical-` (e.g. `graphical-assembly-takeoff.spec.ts`) is
 *      classified as graphical without requiring an explicit tag. This
 *      eliminates the need to add annotations to every existing graphical
 *      spec file; new specs only need the right filename prefix or an
 *      explicit `@graphical` tag.
 *
 * Tagging reference (Playwright ≥ 1.42):
 * ```ts
 * // Entire describe block is graphical:
 * test.describe("Graphical Assembly Takeoff", { tag: "@graphical" }, () => { … });
 *
 * // Single test is graphical (override):
 * test("canvas test", { tag: "@graphical" }, async ({ … }) => { … });
 * ```
 */
export function resolveTestProfile(testInfo: TestInfo): TestProfile {
  if (testInfo.tags.includes("@graphical")) return "graphical";
  if (testInfo.tags.includes("@standard")) return "standard";
  const fileName = path.basename(testInfo.file);
  if (fileName.startsWith("graphical-")) return "graphical";
  return "standard";
}

// ─── Overlay Dismissal ───────────────────────────────────────────────────────

/**
 * Three-pass DevExtreme overlay dismissal with DOM poison-pill fallback.
 *
 * **Pass 1** Escape key — dismisses most `dx-popup` / `dx-dialog` /
 * `dx-tooltip` instances via keyboard, preserving Angular event handlers.
 *
 * **Pass 2** Close-button click — handles overlays that ignore Escape
 * (e.g. non-cancelable modals), using the standard DevExtreme close
 * button or any `[aria-label="Close"]` inside the wrapper.
 *
 * **Pass 3 (poison-pill)** DOM mutation — if an overlay survives both
 * passes (broken close handler, z-index race, animation not completing),
 * its `<div>` node is forcibly removed from the DOM. This is a last-resort
 * measure; the overlay's backing store still exists in Angular, but
 * removing the DOM node prevents it from intercepting pointer events on
 * the next test.
 *
 * Race-condition note: each pass ends with a 1.5 s hidden-wait before the
 * next, giving the Angular animation pipeline time to collapse the wrapper.
 * All steps are `.catch(() => undefined)` so a page.close() mid-teardown
 * does not throw.
 */
async function dismissDevExtremeOverlays(page: Page): Promise<void> {
  const overlaySelector = ".dx-overlay-wrapper:visible";
  const closeButton =
    ".dx-overlay-wrapper .dx-closebutton:visible, " +
    ".dx-overlay-wrapper [aria-label='Close']:visible";

  for (let i = 0; i < 3; i++) {
    const overlayCount = await page.locator(overlaySelector).count().catch(() => 0);
    if (overlayCount === 0) break;

    // Pass 1: keyboard dismiss
    await page.keyboard.press("Escape").catch(() => undefined);

    // Pass 2: close-button click
    const closer = page.locator(closeButton).first();
    const visibleCloser = await closer.isVisible().catch(() => false);
    if (visibleCloser) {
      await closer.click({ force: true }).catch(() => undefined);
    }

    await page
      .locator(overlaySelector)
      .first()
      .waitFor({ state: "hidden", timeout: 1_500 })
      .catch(() => undefined);
  }

  // Pass 3: DOM poison-pill — forcibly detach any overlays that survived
  // the keyboard/button passes. Rare in practice (requires a broken close
  // handler AND the animation not completing within 1.5 s × 3 = 4.5 s).
  const survivingCount = await page.locator(overlaySelector).count().catch(() => 0);
  if (survivingCount > 0) {
    await page
      .evaluate(() => {
        document
          .querySelectorAll<HTMLElement>(".dx-overlay-wrapper")
          .forEach((el) => el.remove());
      })
      .catch(() => undefined);
    console.warn(
      `[ui-recovery] Forcibly removed ${survivingCount} stuck ` +
        `DevExtreme overlay wrapper(s) from the DOM.`
    );
  }
}

// ─── Global Busy-Overlay Settlement ──────────────────────────────────────────

/**
 * Settles platform-level busy overlays before a navigation.
 *
 * Uses a tiered timeout strategy to avoid two distinct race conditions:
 *
 *   **Race 1 — navigate during XHR**: Issuing `page.goto('/all-estimates')`
 *   while an active XHR is in flight can leave Angular's router in a
 *   half-committed state because the `takeWithUntil` / `combineLatest`
 *   subscriptions in the route resolvers complete immediately on navigation
 *   cancel, potentially with partial state. Waiting for spinners to settle
 *   reduces (though does not eliminate) this window.
 *
 *   **Race 2 — canvas tile-render hold**: `/graphical-takeoff` shows a
 *   `mep-spinner-background` while the SVG tile-renderer streams tiles.
 *   We wait up to 10 s; if it does not hide within that budget we apply a
 *   DOM poison-pill to purge it immediately (same strategy as stuck overlays)
 *   rather than blocking the recovery navigate indefinitely.
 *
 * All waits are best-effort: the DOM purge + hard navigate guarantee forward
 * progress regardless of spinner state.
 */
async function settleGlobalBusyOverlays(page: Page): Promise<void> {
  await page
    .locator(".dx-loadpanel")
    .first()
    .waitFor({ state: "hidden", timeout: SPINNER_BUDGETS.dxLoadPanel })
    .catch(() => undefined);

  // 10 s budget — fail-fast drop-out. If the spinner has not hidden by then,
  // forcibly remove it from the DOM so it cannot block the recovery navigate.
  await page
    .locator(".mep-spinner-background")
    .first()
    .waitFor({ state: "hidden", timeout: SPINNER_BUDGETS.mepSpinnerBackground })
    .catch(async () => {
      await page
        .evaluate(() => {
          document
            .querySelectorAll<HTMLElement>(".mep-spinner-background")
            .forEach((el) => el.remove());
        })
        .catch(() => undefined);
      console.warn(
        `[ui-recovery] mep-spinner-background did not hide within ` +
          `${SPINNER_BUDGETS.mepSpinnerBackground} ms — DOM-purged to unblock recovery navigate.`
      );
    });

  await page
    .locator("mep-connection-interrupted")
    .first()
    .waitFor({ state: "hidden", timeout: SPINNER_BUDGETS.connectionInterrupted })
    .catch(() => undefined);
}

// ─── Navigation Strategies ───────────────────────────────────────────────────

/**
 * Fast, best-effort recovery navigate to `/all-estimates`.
 *
 * Uses `waitUntil: 'commit'` (headers received, document begins loading)
 * rather than `'domcontentloaded'` so that slow trailing background XHR
 * requests after a test failure do not hold up the recovery. The `'commit'`
 * phase is sufficient here: we only need the URL to change and the Angular
 * router to start — the next test's authoritative `AllEstimatesPage.goto()`
 * applies the full bootstrap gates.
 *
 * SPA guard: if already on `/all-estimates`, issues a `page.reload()` with
 * the same commit-wait + 20 s cap so the resolver re-fires with the latest
 * grid snapshot.
 */
async function safeNavigateToBase(page: Page): Promise<void> {
  let currentPath: string;
  try {
    currentPath = new URL(page.url()).pathname;
  } catch {
    currentPath = "";
  }

  if (currentPath === "/all-estimates") {
    await page
      .reload({ waitUntil: "commit", timeout: 20_000 })
      .catch(() => undefined);
  } else {
    await page
      .goto("/all-estimates", { waitUntil: "commit", timeout: 20_000 })
      .catch(() => undefined);
  }
}

/**
 * Full bootstrap-aware navigation to `/all-estimates`.
 *
 * Calls `AllEstimatesPage.goto()` which waits for:
 *   1. `#allEstimatesPage` container visible.
 *   2. "Create Estimate" toolbar button **enabled** (the NgRx bootstrap-
 *      complete gate — see `AllEstimatesPage.waitForBootstrap()`).
 *   3. `GET /estimatedata/estimateinfo/allEstimates` response (grid data
 *      snapshot hydrated with the current estimate list).
 *
 * Used in the **before** phase after a previous test failure. A failed test
 * can leave the grid in a stale snapshot state — e.g. a test that created
 * a project/estimate then failed before teardown may or may not have had
 * the grid refresh. The full bootstrap navigation forces the resolver to
 * re-emit so the next test's `waitForEstimateRow()` succeeds on the first
 * attempt rather than timing out against a stale row set.
 */
async function fullBootstrapNavigate(page: Page): Promise<void> {
  const allEstimatesPage = new AllEstimatesPage(page);
  await allEstimatesPage.goto().catch((err: unknown) => {
    console.warn(
      `[ui-recovery] Full bootstrap navigation failed — test will proceed ` +
        `and its own goto() will retry: ` +
        `${err instanceof Error ? err.message : String(err)}`
    );
  });
}

// ─── Public Recovery Entry-Points ─────────────────────────────────────────────

/**
 * **After-test sanitisation** — called at the END of every test by
 * `_interTestUiRecovery`, regardless of pass/fail.
 *
 * Goal: leave the DOM in the most pristine state achievable so the next
 * test's before-phase starts from a known, clean baseline.
 *
 * Sequence:
 *   1. Skip if the page is already closed (worker tear-down in progress).
 *   2. Dismiss all DevExtreme overlays (3 passes + DOM poison-pill).
 *   3. Settle global busy overlays (tiered timeouts).
 *   4. Fast-navigate back to `/all-estimates` (`domcontentloaded`).
 *
 * **Graphical route note**: when a graphical test fails mid-canvas, the
 * page is on `/graphical-takeoff`. The spinner settlement step (budget 20 s)
 * waits for the canvas spinner to clear before the goto fires, avoiding the
 * mid-render route-cancel race described in `settleGlobalBusyOverlays`.
 */
export async function sanitiseAfterTest(page: Page, testLabel: string): Promise<void> {
  if (page.isClosed()) {
    console.warn(
      `[ui-recovery] Skipping after-test sanitisation for "${testLabel}": page is already closed.`
    );
    return;
  }

  await dismissDevExtremeOverlays(page).catch(() => undefined);
  await settleGlobalBusyOverlays(page);
  await safeNavigateToBase(page);
}

/**
 * **Before-test recovery** — called at the START of every test by
 * `_interTestUiRecovery`.
 *
 * @param previousTestFailed - Set to `true` when the immediately preceding
 *   test in this worker ended with a non-`passed`/non-`skipped` status
 *   (tracked by the `workerTestOutcome` worker-scoped fixture). When `true`,
 *   the full bootstrap-aware navigation is performed so the grid snapshot is
 *   guaranteed fresh before the test's first action fires.
 *
 * @param profile - The {@link TestProfile} of the CURRENT test, derived by
 *   {@link resolveTestProfile}. Informs log messages and future routing
 *   extensions (e.g. pre-warming the graphical canvas route if CI budgets
 *   allow).
 *
 * **Fast path** (`previousTestFailed === false`): no-op. The
 * `sanitiseAfterTest` at the end of the previous test already landed the
 * page on `/all-estimates`. The test's own first-action `goto()` is the
 * authoritative bootstrap gate.
 *
 * **Slow path** (`previousTestFailed === true`): run a full overlay/spinner
 * dismissal followed by `AllEstimatesPage.goto()`. This covers the scenario
 * where `sanitiseAfterTest` landed the page on `/all-estimates` via
 * `domcontentloaded` but the bootstrap chain hadn't finished, leaving the
 * "Create Estimate" button still disabled. Without this recovery step the
 * next test's `waitForEstimateRow()` could stall if the grid hasn't yet
 * received the resolver response.
 *
 * **Graphical recovery note** (Scenario C): when the failing test was
 * graphical, the sanitise step already navigated away from
 * `/graphical-takeoff`. This function only needs to ensure `/all-estimates`
 * is fully bootstrapped — the test's own `allEstimatesPage.goto()` +
 * `goToEstimate()` drives the remaining navigation into the canvas. No
 * pre-opening of the drawing estimate is attempted here: doing so would add
 * a redundant 90 s `goToEstimate` dblclick cycle before the test's OWN
 * identical step, wasting CI time.
 */
export async function recoverBeforeTest(
  page: Page,
  testLabel: string,
  previousTestFailed: boolean,
  profile: TestProfile
): Promise<void> {
  if (page.isClosed()) {
    console.warn(
      `[ui-recovery] Skipping before-test recovery for "${testLabel}": page is already closed.`
    );
    return;
  }

  if (!previousTestFailed) {
    // Fast path: nothing to do — sanitiseAfterTest left us on /all-estimates.
    return;
  }

  // Slow path: previous test failed — guarantee a fully bootstrapped
  // /all-estimates before this test's first action fires.
  console.log(
    `[ui-recovery] Previous test failed — performing full bootstrap recovery ` +
      `before "${testLabel}" (profile: ${profile}).`
  );
  await dismissDevExtremeOverlays(page).catch(() => undefined);
  await settleGlobalBusyOverlays(page);
  await fullBootstrapNavigate(page);
}

// ─── Legacy Entry-Point ───────────────────────────────────────────────────────

/**
 * @deprecated Use `sanitiseAfterTest` (after-phase) and
 * `recoverBeforeTest` (before-phase) directly. This wrapper exists only
 * for call-sites that have not yet been migrated.
 *
 * Behaviour: delegates to `sanitiseAfterTest` regardless of phase (matches
 * the prior implementation which ran the same routine for both phases).
 */
export async function recoverInterTestUiState(
  page: Page,
  options: IUiRecoveryOptions
): Promise<void> {
  await sanitiseAfterTest(page, options.testLabel);
}
