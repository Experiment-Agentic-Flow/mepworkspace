/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file managed-page.ts
 *
 * Resilient, worker-scoped page fixture (`managedPage`) that persists the
 * browser page across tests in the same Playwright worker and applies
 * intelligent, profile-aware state recovery between each test.
 *
 * ## Usage
 *
 * Replace `page` with `managedPage` in any spec that needs smart recovery:
 *
 * ```ts
 * import { test } from "../../fixtures";
 *
 * test("my test", async ({ managedPage }) => {
 *   const allEstimatesPage = new AllEstimatesPage(managedPage);
 *   await allEstimatesPage.goto();
 *   // ...
 * });
 * ```
 *
 * `managedPage` is the same underlying worker-scoped `Page` object returned
 * by `loggedInPage` — the fixture adds a before/after lifecycle wrapper, not
 * a new browser window.
 *
 * ## Profile Detection
 *
 * Tests are automatically profiled as `"graphical"` or `"standard"`:
 *
 * | Signal | Priority | Example |
 * |--------|----------|---------|
 * | `@graphical` Playwright tag | 1st (highest) | `test.describe("…", { tag: "@graphical" }, …)` |
 * | `@standard` Playwright tag  | 1st (highest) | `test("…", { tag: "@standard" }, …)` |
 * | `graphical-` filename prefix | 2nd (heuristic) | `graphical-assembly-takeoff.spec.ts` |
 * | (none of the above) | default | → `"standard"` |
 *
 * ## Recovery Scenarios
 *
 * | Scenario | Trigger | Recovery Action |
 * |----------|---------|-----------------|
 * | **A — Standard after failure** | `lastTestFailed=true`, profile=`standard` | Full bootstrap nav → fresh grid snapshot |
 * | **B — First graphical test** | `lastTestFailed=false` OR transition from `standard` | No extra work; `sharedDrawingTakeoffEstimate` auto-provisions |
 * | **C — Graphical after failure** | `lastTestFailed=true`, profile=`graphical` | Full bootstrap nav after canvas-spinner settlement; drawing row guaranteed in grid |
 *
 * ## Coexistence with `_interTestUiRecovery`
 *
 * `_interTestUiRecovery` is an auto fixture that runs lightweight
 * sanitization (overlay dismissal + fast domcontentloaded navigate to
 * `/all-estimates`) for EVERY test. `managedPage` runs AFTER that
 * sanitization step and adds the smart routing layer (full bootstrap
 * navigate + outcome tracking) for tests that opt in. The two fixtures
 * compose cleanly:
 *
 *   1. `_interTestUiRecovery` before — dismiss overlays, fast nav (all tests)
 *   2. `managedPage` before — smart routing if prev failed (opt-in)
 *   3. Test body
 *   4. `managedPage` after — record outcome
 *   5. `_interTestUiRecovery` after — final sanitize (all tests)
 */

import * as path from "path";
import { type Page, type TestInfo } from "@playwright/test";
import { AllEstimatesPage } from "../pages/all-estimates.page";

// ─── Public Types ─────────────────────────────────────────────────────────────

/**
 * Worker-scoped mutable record shared by all `managedPage` lifecycle calls
 * within the same Playwright worker. Initialized once per worker by the
 * `workerTestOutcome` fixture in `fixtures/index.ts`.
 *
 * Exported here so it can be the canonical type definition; `fixtures/index.ts`
 * imports and re-exports it as `IWorkerTestOutcome`.
 */
export interface WorkerState {
  /**
   * `true` when the most recently completed test ended with any status
   * other than `"passed"` or `"skipped"`. Reset to `false` on every
   * passing test so the fast-path is restored immediately.
   */
  lastTestFailed: boolean;
  /**
   * Profile of the most recently completed test. `null` until the first
   * test in the worker completes. Used to detect profile transitions
   * (e.g. `"standard"` → `"graphical"`) for diagnostic logging.
   */
  lastTestProfile: TestProfile | null;
}

/**
 * Coarse classification of a test. Drives the recovery routing strategy
 * applied by `managedPage`'s before-phase.
 *
 *   `"graphical"` — canvas-based takeoff via `/graphical-takeoff`.
 *   `"standard"`  — grid-based takeoff via `/estimate-takeoff`.
 */
export type TestProfile = "graphical" | "standard";

// ─── Spinner / Overlay Budgets ────────────────────────────────────────────────

/**
 * Per-overlay wait budgets (milliseconds).
 *
 * `mepSpinnerBackground` uses a **10 s** budget — reduced from 20 s to
 * enforce a fail-fast drop-out. If the canvas tile-renderer spinner has
 * not settled within 10 s, we treat it as stuck and apply a DOM
 * poison-pill purge (see `settleGlobalBusyOverlays`) rather than waiting
 * passively. The full-bootstrap navigate that follows collapses any
 * remaining render state anyway.
 *
 * All waits are best-effort: the DOM purge + hard navigate guarantee
 * forward progress regardless of spinner state.
 */
const SPINNER_BUDGETS = {
  dxLoadPanel: 10_000,
  mepSpinnerBackground: 10_000,
  connectionInterrupted: 10_000,
} as const;

// ─── Profile Detection ────────────────────────────────────────────────────────

/**
 * Derives the test profile from `testInfo` using two independent signals,
 * applied in strict priority order so tag annotations always win over the
 * filename heuristic.
 *
 * 1. **Playwright tag** (`@graphical` / `@standard`) — explicit opt-in/out.
 * 2. **Filename prefix** (`graphical-*.spec.ts`) — zero-configuration default
 *    so existing graphical specs don't need manual tagging.
 *
 * Examples:
 * ```ts
 * // Tag entire describe block as graphical (overrides filename):
 * test.describe("Canvas Suite", { tag: "@graphical" }, () => { … });
 *
 * // Opt a spec out of graphical detection despite graphical- prefix:
 * test.describe("Edge case", { tag: "@standard" }, () => { … });
 * ```
 */
export function resolveTestProfile(testInfo: TestInfo): TestProfile {
  if (testInfo.tags.includes("@graphical")) return "graphical";
  if (testInfo.tags.includes("@standard")) return "standard";
  return path.basename(testInfo.file).startsWith("graphical-") ? "graphical" : "standard";
}

// ─── DevExtreme Overlay Dismissal ────────────────────────────────────────────

/**
 * Three-pass DevExtreme overlay dismissal with DOM poison-pill fallback.
 *
 * **Pass 1 — Keyboard (Escape)**: Handles most `dx-popup` / `dx-dialog` /
 * `dx-tooltip` overlays via the native keyboard dismiss path. Preferred
 * over programmatic close because it fires the Angular component's own
 * `(onHiding)` / `(onHidden)` event handlers, keeping the NgRx store
 * consistent.
 *
 * **Pass 2 — Close-button click**: Handles non-cancelable modals (where
 * `closeOnOutsideClick: false`) that ignore Escape. Targets the standard
 * DevExtreme `.dx-closebutton` or any element with `aria-label="Close"`.
 *
 * **Pass 3 — DOM poison-pill**: If an overlay survives both keyboard and
 * button passes (broken close handler, or animation didn't complete within
 * the 1.5 s inter-pass wait), the overlay's DOM node is forcibly detached
 * from the layout tree via `page.evaluate()`. This prevents it from
 * intercepting pointer events (z-index stacking) for the next test.
 * The Angular component backing the overlay remains alive in memory but
 * is inert without a DOM node.
 *
 * Race-condition note: each pass ends with a 1.5 s `waitFor({ state: "hidden" })`
 * before proceeding. This gives the CSS animation pipeline time to collapse
 * the `dx-overlay-wrapper` after the close signal lands. All steps are
 * `.catch(() => undefined)` so a `page.close()` mid-teardown never throws.
 */
async function dismissDevExtremeOverlays(page: Page): Promise<void> {
  const wrapperSel = ".dx-overlay-wrapper:visible";
  const closeBtnSel =
    ".dx-overlay-wrapper .dx-closebutton:visible, " +
    ".dx-overlay-wrapper [aria-label='Close']:visible";

  for (let pass = 0; pass < 3; pass++) {
    const count = await page.locator(wrapperSel).count().catch(() => 0);
    if (count === 0) break;

    // Pass 1 — keyboard
    await page.keyboard.press("Escape").catch(() => undefined);

    // Pass 2 — close button (if visible)
    const btn = page.locator(closeBtnSel).first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click({ force: true }).catch(() => undefined);
    }

    // Wait for the overlay to collapse before the next pass
    await page
      .locator(wrapperSel)
      .first()
      .waitFor({ state: "hidden", timeout: 1_500 })
      .catch(() => undefined);
  }

  // Pass 3 — DOM poison-pill: forcibly detach any survivors from the layout tree.
  // Triggered only when the keyboard + button passes fail (broken close handler).
  const surviving = await page.locator(wrapperSel).count().catch(() => 0);
  if (surviving > 0) {
    await page
      .evaluate(() => {
        document
          .querySelectorAll<HTMLElement>(".dx-overlay-wrapper")
          .forEach((el) => el.remove());
      })
      .catch(() => undefined);
    console.warn(
      `[managedPage] Poison-pill applied: removed ${surviving} stuck ` +
        `DevExtreme overlay wrapper(s) from the DOM.`
    );
  }
}

// ─── Global Busy-Overlay Settlement ──────────────────────────────────────────

/**
 * Settles platform-level busy overlays with tiered timeouts before
 * issuing a `page.goto()`, reducing the probability of triggering
 * route-cancel races.
 *
 * Race 1 — **Navigate during XHR**: `page.goto('/all-estimates')` while
 * an active XHR is in flight causes Angular's router to cancel the current
 * navigation. The `combineLatest(…).pipe(take(1))` subscriptions in route
 * resolvers complete immediately on cancel, sometimes with partial state.
 * Waiting for spinners (which proxy active XHR) reduces this window.
 *
 * Race 2 — **Canvas tile-render hold**: `/graphical-takeoff` holds
 * `mep-spinner-background` visible while the SVG tile-renderer streams
 * tiles. We wait up to 10 s; if it does not hide within that budget we
 * apply a DOM poison-pill to purge it immediately (same strategy as stuck
 * DevExtreme overlays) rather than blocking the recovery navigate.
 */
async function settleGlobalBusyOverlays(page: Page): Promise<void> {
  await page
    .locator(".dx-loadpanel")
    .first()
    .waitFor({ state: "hidden", timeout: SPINNER_BUDGETS.dxLoadPanel })
    .catch(() => undefined);

  // 10 s budget — fail-fast drop-out. On timeout, forcibly remove the
  // spinner from the DOM so it cannot block the recovery navigate.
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
        `[managedPage] mep-spinner-background did not hide within ` +
          `${SPINNER_BUDGETS.mepSpinnerBackground} ms — DOM-purged to unblock recovery navigate.`
      );
    });

  await page
    .locator("mep-connection-interrupted")
    .first()
    .waitFor({ state: "hidden", timeout: SPINNER_BUDGETS.connectionInterrupted })
    .catch(() => undefined);
}

// ─── Navigation Strategies ────────────────────────────────────────────────────

/**
 * Full bootstrap-aware navigation to `/all-estimates`.
 *
 * Calls `AllEstimatesPage.goto()` which waits for three sequential gates
 * before resolving:
 *
 *   1. `#allEstimatesPage` container visible (Angular route committed).
 *   2. "Create Estimate" button **ENABLED** — the NgRx bootstrap-complete
 *      gate: the button is bound to a predicate that goes `true` only after
 *      `auth/identity/permissions/license/customerForest` slices are all
 *      hydrated. Waiting for ENABLED (not just visible) is what the Selenium
 *      `WaitUntilElementIsDisplayedAndEnabled` call did — this is the
 *      equivalent.
 *   3. `GET /estimatedata/estimateinfo/allEstimates` resolver response —
 *      guarantees the grid contains the latest `EstimateInfo[]` snapshot,
 *      including any estimate created by the fixture layer out-of-band.
 *
 * Used exclusively in the slow path of `recoverManagedPageBefore` (when
 * `prevFailed === true`). A failure here is logged and swallowed — the
 * test's own `allEstimatesPage.goto()` call will retry and surface any
 * persistent navigation issue with full diagnostic context.
 */
async function fullBootstrapNavigate(page: Page): Promise<void> {
  const allEstimatesPage = new AllEstimatesPage(page);
  await allEstimatesPage.goto().catch((err: unknown) => {
    console.warn(
      `[managedPage] Full bootstrap navigation failed — ` +
        `test will proceed and its own goto() will retry: ` +
        `${err instanceof Error ? err.message : String(err)}`
    );
  });
}

// ─── Exported Lifecycle Functions ─────────────────────────────────────────────

/**
 * **Pre-test recovery** — called at the START of every `managedPage` test.
 *
 * Implements the three context-aware routing scenarios:
 *
 * **Scenario A — Standard after failure** (`prevFailed=true`, `profile=standard`):
 *   Full bootstrap navigation ensures the estimate grid has a fresh
 *   `EstimateInfo[]` snapshot. The test's own `goto()` + `goToEstimate()`
 *   then opens the standard estimate without racing a stale grid row.
 *
 * **Scenario B — First graphical test** (cold start, `prevFailed=false`):
 *   Fast-path skip. The `sharedDrawingTakeoffEstimate` worker fixture has
 *   already auto-provisioned the drawing estimate. The test's own
 *   `allEstimatesPage.goto()` + `waitForEstimateRow()` + `goToEstimate()`
 *   sequence handles opening it. No pre-warming here — a pre-emptive
 *   `goToEstimate()` call would add a redundant 90 s dblclick window
 *   before the test's identical step.
 *
 * **Scenario C — Graphical after failure** (`prevFailed=true`, `profile=graphical`):
 *   Overlay dismissal + canvas-spinner settlement (20 s budget) + full
 *   bootstrap navigation. The prior sanitisation step already navigated
 *   away from `/graphical-takeoff`; this step ensures the `/all-estimates`
 *   grid is fully bootstrapped with the drawing estimate row visible.
 *   The test's own `goToEstimate()` re-enters the canvas cleanly.
 *
 * **Fast path** (`prevFailed=false`): immediate no-op for ALL profiles.
 * `_interTestUiRecovery` already left the page on `/all-estimates` after
 * the previous test. No redundant navigation.
 *
 * @param page         - Worker-scoped Page object.
 * @param testLabel    - Human-readable test title for diagnostic logging.
 * @param prevFailed   - `true` iff the previous test in this worker
 *                       ended with `failed` / `timedOut` / `interrupted`.
 * @param profile      - Resolved {@link TestProfile} of the CURRENT test.
 * @param prevProfile  - Profile of the PREVIOUS test (for transition logging).
 */
export async function recoverManagedPageBefore(
  page: Page,
  testLabel: string,
  prevFailed: boolean,
  profile: TestProfile,
  prevProfile: TestProfile | null
): Promise<void> {
  // Guard: skip entirely if the page is already closed (worker teardown).
  if (page.isClosed()) {
    console.warn(
      `[managedPage] Pre-test recovery skipped for "${testLabel}": page is already closed.`
    );
    return;
  }

  // Fast path: previous test passed — no recovery needed.
  // The `_interTestUiRecovery` auto-fixture already left the page on
  // /all-estimates. The test's own goto() is the authoritative bootstrap gate.
  if (!prevFailed) {
    if (prevProfile !== null && prevProfile !== profile) {
      console.log(
        `[managedPage] Profile transition: ${prevProfile} → ${profile} ` +
          `for "${testLabel}" (no recovery needed — previous test passed).`
      );
    }
    return;
  }

  // Slow path: previous test failed.
  // The sanitisation step in _interTestUiRecovery's after-phase already
  // dismissed overlays and issued a fast domcontentloaded navigate to
  // /all-estimates. We now apply the full bootstrap navigation on top to
  // ensure the grid snapshot is fresh and the NgRx bootstrap chain has
  // completed before this test's first action fires.
  console.log(
    `[managedPage] Previous test failed (profile: ${prevProfile ?? "unknown"} → ${profile}). ` +
      `Running full bootstrap recovery before "${testLabel}".`
  );

  // Re-run overlay/spinner dismissal in case _interTestUiRecovery's fast
  // sanitise did not fully clear a canvas-route spinner (20 s budget).
  await dismissDevExtremeOverlays(page).catch(() => undefined);
  await settleGlobalBusyOverlays(page);
  await fullBootstrapNavigate(page);
}

/**
 * **Post-test sanitisation** — called at the END of every `managedPage` test.
 *
 * Records the test outcome into `workerState` BEFORE sanitising so the
 * next test's pre-phase reads an accurate flag even if sanitisation itself
 * throws (which would be swallowed by the caller's `.catch`).
 *
 * Sanitisation sequence:
 *   1. Guard: exit if page is already closed.
 *   2. Record `testInfo.status` → `workerState.lastTestFailed`.
 *   3. Record `profile` → `workerState.lastTestProfile`.
 *
 * Note: the page sanitisation itself (overlay dismissal + navigate to
 * /all-estimates) is delegated to `_interTestUiRecovery`'s after-phase,
 * which runs AFTER this fixture's teardown in Playwright's reverse-teardown
 * order. This avoids double sanitisation while keeping the outcome recorded
 * as early as possible.
 *
 * @param page        - Worker-scoped Page object.
 * @param testLabel   - Human-readable test title for diagnostic logging.
 * @param testInfo    - Playwright `TestInfo` for the completed test.
 * @param profile     - Resolved profile of the completed test.
 * @param workerState - Shared mutable worker state to update.
 */
export function recordManagedPageOutcome(
  page: Page,
  testLabel: string,
  testInfo: TestInfo,
  profile: TestProfile,
  workerState: WorkerState
): void {
  // Guard: if the page is already closed, record the failure state and return.
  // Do not attempt any page interaction (sanitisation is also skipped in this case).
  if (page.isClosed()) {
    console.warn(
      `[managedPage] Post-test outcome recording for "${testLabel}": page is already closed — ` +
        `marking as failed for recovery purposes.`
    );
    workerState.lastTestFailed = true;
    workerState.lastTestProfile = profile;
    return;
  }

  const testFailed =
    testInfo.status !== "passed" && testInfo.status !== "skipped";

  workerState.lastTestFailed = testFailed;
  workerState.lastTestProfile = profile;

  if (testFailed) {
    console.log(
      `[managedPage] Test "${testLabel}" ended with status "${testInfo.status}" ` +
        `(profile: ${profile}) — recovery will be applied before the next test.`
    );
  }
}
