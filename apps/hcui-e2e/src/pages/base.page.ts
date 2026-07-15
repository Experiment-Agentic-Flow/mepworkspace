/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Abstract base class for all Page Object Models in hcui-e2e.
 *
 * Enforces the Phase 4 Web-First standards:
 *   - All interactions use Playwright's built-in actionability checks
 *     (visible + stable + enabled polling) — never page.waitForTimeout().
 *   - All locators are returned as typed `Locator` objects, never raw strings.
 *   - Navigations use `page.goto()` / `page.waitForURL()` with the configured
 *     navigationTimeout (30 s) from playwright.config.ts.
 *
 * Locator hierarchy (Priority 1 → 3):
 *   1. Static IDs  — page.getByTestId('id') or page.locator('[data-testid="id"]')
 *                    Essential for DevExtreme / Wijmo components that lack ARIA roles.
 *   2. User-facing — page.getByRole(), page.getByLabel(), page.getByText()
 *                    Accessibility-first; resilient to markup changes.
 *   3. Semantic CSS — page.locator('.well-known-class') as last resort.
 *                    Strictly prohibited: deep CSS (div > span) and XPath.
 *
 * @example
 *   export class MyFeaturePage extends BasePage {
 *     readonly saveButton = this.page.getByRole('button', { name: 'Save' });
 *
 *     async goto(): Promise<void> {
 *       await this.page.goto('/my-feature');
 *     }
 *   }
 */
export abstract class BasePage {
  constructor(readonly page: Page) {}

  /**
   * Navigate to the page. Every concrete POM must implement its own URL
   * and optional query-string logic here.
   */
  abstract goto(): Promise<void>;

  /**
   * Wait for the browser `load` event.
   * Use for smoke/network tests that need to observe responses regardless
   * of Angular bootstrapping state or authentication.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  /**
   * Open an ng-select dropdown and choose the option whose visible text
   * matches `optionText`.
   *
   * This centralizes the repeated provider-selection pattern used across
   * the hcui-e2e page objects so the same interaction semantics are shared.
   */
  async selectDropdownOption(
    dropdown: Locator,
    optionText: string,
    options?: {
      timeoutMs?: number;
      optionNotFoundMessage?: string;
      message?: string;
    }
  ): Promise<void> {
    const currentValue = await dropdown
      .locator('.ng-value-container .ng-value')
      .first()
      .innerText()
      .catch(() => '');

    if (currentValue.trim() === optionText) return;

    await dropdown.locator('.ng-select-container').click();
    const option = this.page.getByRole('listbox').getByText(optionText, {
      exact: true,
    });
    await expect(option, {
      message:
        options?.optionNotFoundMessage ??
        `"${optionText}" option not found in the dropdown.`,
    }).toBeVisible({ timeout: options?.timeoutMs ?? 10_000 });
    await option.click();
    await expect(
      dropdown.locator('.ng-value-container .ng-value').first(),
      {
        message:
          options?.message ?? `Dropdown did not switch to "${optionText}".`,
      }
    ).toHaveText(optionText, { timeout: 5_000 });
  }

  /**
   * Ensure a provider dropdown is visible and set to the requested provider.
   *
   * This is the shared wrapper used by takeoff-style panels that all expose
   * the same ng-select provider surface (Items, Assemblies, Replace dialog,
   * etc.).
   */
  async ensureProvider(
    dropdown: Locator,
    providerName: string,
    options?: {
      timeoutMs?: number;
      dropdownNotVisibleMessage?: string;
      optionNotFoundMessage?: string;
      message?: string;
    }
  ): Promise<void> {
    await this.ensureDropdownOption(dropdown, providerName, {
      timeoutMs: options?.timeoutMs,
      dropdownNotVisibleMessage:
        options?.dropdownNotVisibleMessage ??
        `Dropdown did not become visible before selecting "${providerName}".`,
      optionNotFoundMessage:
        options?.optionNotFoundMessage ??
        `"${providerName}" option not found in the dropdown.`,
      message: options?.message ?? `Dropdown did not switch to "${providerName}".`,
    });
  }

  /**
   * Ensure an ng-select dropdown is visible and set to the requested option.
   *
   * This wrapper is used by page objects that need to assert the dropdown
   * is rendered before selecting the provider option.
   */
  async ensureDropdownOption(
    dropdown: Locator,
    optionText: string,
    options?: {
      timeoutMs?: number;
      dropdownNotVisibleMessage?: string;
      optionNotFoundMessage?: string;
      message?: string;
    }
  ): Promise<void> {
    await expect(dropdown, {
      message:
        options?.dropdownNotVisibleMessage ??
        `Dropdown did not become visible before selecting "${optionText}".`,
    }).toBeVisible({ timeout: options?.timeoutMs ?? 10_000 });

    await this.selectDropdownOption(dropdown, optionText, {
      timeoutMs: options?.timeoutMs,
      optionNotFoundMessage: options?.optionNotFoundMessage,
      message: options?.message,
    });
  }

  /**
   * Resilient dblclick → navigation gesture for DevExtreme grids.
   *
   * Use instead of a raw `row.dblclick()` whenever the gesture needs to
   * (a) cause an NgRx dispatch via DevExtreme's `onRowDblClick` AND
   * (b) cause a router navigation as a side effect.
   *
   * A bare `await row.dblclick()` followed by `await page.waitForURL(...)`
   * is unreliable for three reasons that all manifest as "the dblclick
   * did nothing":
   *
   *   1. Spinner-overlay race — `<mep-spinner-background>` is injected
   *      on the grid host while `isBusy()` is true. Playwright's
   *      `dblclick` issues two synthetic clicks; the first toggles
   *      `isBusy()`, the second hits the overlay, and `dxdblclick` is
   *      never raised.
   *   2. Virtual rendering — DevExtreme materialises rows lazily. A
   *      row that exists in the data source may not yet have a DOM
   *      node at the computed bounding box.
   *   3. Guard / resolver first-emission — most downstream routes
   *      guard on NgRx state (e.g. `selectedEstimate$`,
   *      `customerForestId`). If the gesture fires before the bootstrap
   *      chain has populated those slices, the resolver completes
   *      silently and the router cancels.
   *
   * Layered mitigations (in order):
   *   1. Listener registered BEFORE the gesture — never miss a fast
   *      resolver landing (race-prevention pattern, §3 of `assertions.md`).
   *   2. `scrollIntoViewIfNeeded()` — force the row into the viewport so
   *      the virtual scroller materialises a DOM node for it.
   *   3. `focus()` — DevExtreme attaches some pointer handlers lazily on
   *      first focus; this primes the grid's internal event pipeline so
   *      the very first synthetic mousedown is observed.
   *   4. `dblclick({ force: true, delay: 100 })` — the 100 ms `delay`
   *      issues two mousedown/mouseup pairs spaced inside DevExtreme's
   *      ~300 ms `dxdblclick` threshold, AND `force: true` skips
   *      Playwright's pointer-event-interception check so the spinner
   *      overlay can no longer swallow the second click.
   *   5. Diagnostic-rich timeout — surfaces the real cause instead of
   *      a generic `waitForURL: Timeout 60000ms exceeded`, so a healing
   *      run has signal to triage from.
   *
   * @param rowLocator - Locator scoped to the single grid row to open.
   *   Caller is responsible for filtering by name / id (e.g.
   *   `grid.locator('.dx-data-row').filter({ hasText: name }).first()`).
   * @param expectedUrlPattern - Regex matched against `URL.pathname` of
   *   the navigation target. Pass an alternation when multiple landings
   *   are valid (e.g. `/(estimate-takeoff|graphical-takeoff|takeoff-options)/`).
   * @param label - Short identifier included in the timeout error so the
   *   call site is obvious without a stack trace (e.g. `goToEstimate(name)`).
   * @param timeoutMs - Budget for the `waitForURL` listener, measured
   *   from the listener registration (just before the row-visibility
   *   wait and the dblclick gesture) through the navigation completing.
   *   This INCLUDES the post-registration pre-gesture overhead — the
   *   row-visibility wait (15 s budget), `scrollIntoViewIfNeeded`,
   *   `hover`, `focus`, and the dblclick itself (Playwright actionability
   *   defaults, ~5-10 s each in pathological cases). Realistic worst-
   *   case post-registration pre-gesture consumption is ~25 s; the
   *   default 60 s leaves ~35 s for the actual route resolver. The
   *   pre-gesture OVERLAY waits (`.dx-loadpanel`, `.mep-spinner-
   *   background`, `mep-connection-interrupted`) all complete BEFORE
   *   the listener is registered and do NOT consume this budget.
   *   Defaults to 60 s so route resolvers that hit cold network paths
   *   still have headroom.
   */
  async resilientDblClickRow(
    rowLocator: Locator,
    expectedUrlPattern: RegExp,
    label: string,
    timeoutMs: number = 60_000
  ): Promise<void> {
    // DevExtreme Resiliency: Wait for LoadPanel to detach before interaction.
    // `.first()` keeps the check strict-mode safe on pages that render
    // multiple DevExtreme grids (e.g. Estimate's items + audit-trail
    // tabs); the grid we are about to interact with is always the
    // topmost, so the first match is the relevant one.
    //
    // Assumption: at MOST one `.dx-loadpanel` is actively visible at
    // interaction time. If two grids on the same page were simultaneously
    // loading, `.first()` could match the one for the other grid (which
    // is already not-visible) and pass while the grid we care about is
    // still busy. The subsequent `.mep-spinner-background` wait + the
    // `force: true` dblclick provide a fallback today; revisit this
    // selector if a future test interacts with a page that has two
    // simultaneously-busy DevExtreme grids.
    await expect(
      this.page.locator('.dx-loadpanel').first()
    ).not.toBeVisible({ timeout: 15_000 });

    // App-level overlay resiliency. In addition to DevExtreme's own
    // `.dx-loadpanel`, two Trimble shells routinely sit over the grid and
    // swallow synthetic clicks:
    //
    //   - `.mep-spinner-background` (or any `mep-spinner` host): rendered
    //     while NgRx route data is hydrating. Playwright's dblclick lands
    //     on the overlay div, so DevExtreme never sees `dxdblclick`.
    //   - `mep-connection-interrupted`: shown when the app loses its auth
    //     / SignalR socket. While visible, `loadAndSelectEstimate` is
    //     dispatched but the orchestration effect can't reach the API and
    //     the router stays put. Wait until it has retracted before
    //     re-issuing the gesture.
    //
    // Both are scoped to the document root, so we use `.first()` to avoid
    // strict-mode issues if multiple instances exist.
    await expect(
      this.page.locator('.mep-spinner-background').first()
    ).toBeHidden({ timeout: 30_000 });
    await expect(
      this.page.locator('mep-connection-interrupted').first()
    ).toBeHidden({ timeout: 30_000 });

    const navigated = this.page.waitForURL(
      (url) => expectedUrlPattern.test(url.pathname),
      { timeout: timeoutMs }
    );

    await expect(rowLocator).toBeVisible({ timeout: 15_000 });
    await rowLocator.scrollIntoViewIfNeeded();
    // Prime & Execute: hover → focus → dblclick to let DevExtreme Store sync.
    // `force: true` skips Playwright's pointer-event-interception check so
    // a re-appearing spinner overlay can no longer swallow the second
    // synthetic click (the comment block above documents this).
    await rowLocator.hover();
    await rowLocator.focus();
    await rowLocator.dblclick({ force: true, delay: 100 });

    try {
      await navigated;
    } catch (err) {
      // Capture overlay state at the time of failure so the next triage
      // pass has signal beyond "navigation never completed".
      //
      // The `.catch(() => false)` is NOT defending against isVisible()
      // itself rejecting — Playwright's `Locator.isVisible()` returns
      // `false` for missing / detached elements and never throws on
      // that path. It defends against the page or browser context
      // having already been closed by the time the error handler
      // runs (e.g. when the outer test timeout closed the page
      // mid-navigation). In that case `isVisible()` rejects with
      // "Target page, context or browser has been closed" and we
      // want to still surface the augmented error rather than
      // losing the original cause to a secondary throw.
      const spinnerVisible = await this.page
        .locator('.mep-spinner-background')
        .first()
        .isVisible()
        .catch(() => false);
      const connectionInterruptedVisible = await this.page
        .locator('mep-connection-interrupted')
        .first()
        .isVisible()
        .catch(() => false);
      throw new Error(
        `[resilientDblClickRow:${label}] Navigation matching ` +
          `${expectedUrlPattern} never completed within ${timeoutMs} ms. ` +
          `Final URL: ${this.page.url()}. ` +
          `mep-spinner-background visible: ${spinnerVisible}. ` +
          `mep-connection-interrupted visible: ${connectionInterruptedVisible}. ` +
          (err instanceof Error ? err.message : String(err))
      );
    }
  }
}
