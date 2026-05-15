import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';
import { EstimateModalPage } from './estimate-modal.page';

/**
 * Page Object Model for the All Estimates landing page.
 *
 * This is the first page a ProjectOwner user sees after a successful login.
 * It is used as the post-login assertion target in Login.spec.ts and
 * auth.setup.ts to confirm the Cognito authentication flow completed.
 *
 * Locator strategy (Phase 4 hierarchy):
 *   Priority 2 — getByLabel('breadcrumb') is a semantic ARIA landmark locator,
 *   resilient to markup changes. The inner `span` + `hasText` filter targets the
 *   specific breadcrumb segment because the nav contains multiple spans.
 *   No XPath or deep CSS selectors are used.
 */
export class AllEstimatesPage extends BasePage {
  /**
   * The "All Estimates" breadcrumb segment — visible only after a successful
   * login redirect lands on this page. Used as the canonical post-login
   * assertion to confirm the user is on the correct page.
   */
  readonly breadcrumb: Locator;

  /** Present in the DOM only after Angular and mep-layout have fully bootstrapped. */
  readonly mainContent: Locator;

  /**
   * "Create Estimate" button in the page toolbar.
   * TODO: Confirm the exact button name via ARIA snapshot if this fails.
   */
  readonly createEstimateButton: Locator;

  /**
   * Pencil icon in the grid toolbar; only enabled once a row is selected.
   *
   * FIXME (locator-priority deviation): the HCUI app does not yet expose an
   * `aria-label` on this button, so it is unreachable by
   * `getByRole('button', { name: 'Edit' })`. As a temporary workaround we
   * scope to the labelled `toolbar "Data grid toolbar"` and select
   * positionally — the toolbar's button order must be confirmed via ARIA
   * snapshot. Update the index if the order differs.
   *
   * TODO: File a follow-up ticket to add `aria-label="Edit"` (or
   * `data-testid="edit-estimate-btn"`) to the toolbar edit button, then
   * replace this with a named lookup.
   */
  readonly editIconButton: Locator;

  /** Data grid toolbar — the labelled wrapper around the action buttons. */
  readonly gridToolbar: Locator;

  constructor(page: Page) {
    super(page);
    this.breadcrumb = page
      .getByLabel('breadcrumb')
      .locator('span')
      .filter({ hasText: 'All Estimates' });

    this.mainContent = page.locator('#mainContent');

    this.gridToolbar = this.mainContent.getByRole('toolbar', {
      name: 'Data grid toolbar',
    });

    this.createEstimateButton = this.mainContent.getByRole('button', {
      name: 'Create Estimate',
      exact: true,
    });

    // TODO: Confirm the positional index of the Edit button in the All Estimates
    // toolbar via ARIA snapshot. The Projects page toolbar has Edit at index 2
    // (Create Estimate=0, delete=1, Edit=2, Create Project=3). The All Estimates
    // toolbar layout may differ.
    this.editIconButton = this.page.locator('#editEstimate');
  }

  /**
   * Navigate directly to the All Estimates page and wait for the grid data
   * to be returned by the API.
   *
   * Registering waitForResponse before page.goto ensures the listener is in
   * place before the Angular app fires its GET estimates XHR.
   */
  async goto(): Promise<void> {
    const estimatesDataLoaded = this.page.waitForResponse(
      (resp) =>
        resp.url().includes('estimateinfo/allEstimates') &&
        resp.request().method() === 'GET' &&
        resp.status() === 200,
      { timeout: 30_000 }
    );
    await Promise.all([
      this.page.goto('/all-estimates'),
      estimatesDataLoaded,
    ]);
  }

  /**
   * Wait for the All Estimates page to be fully rendered — both the breadcrumb
   * (proves Angular routing has settled and mep-layout has painted) and the
   * "Create Estimate" button (proves the page toolbar has mounted).
   *
   * Both waitFor calls use an explicit 60s timeout because `locator.waitFor()`
   * defaults to the actionTimeout (10s), which is too tight for the Angular
   * app's async bootstrapping and NgRx store hydration on the first cold load.
   */
  async waitForGrid(): Promise<void> {
    await this.breadcrumb.waitFor({ state: 'visible', timeout: 60_000 });
    await this.createEstimateButton.waitFor({ state: 'visible', timeout: 60_000 });
  }

  /**
   * Locator for an estimate row identified by its exact name.
   *
   * @param name - The exact estimate name to find in the grid.
   */
  estimateByName(name: string): Locator {
    return this.mainContent
      .locator('[data-test-field="name"]')
      .getByText(name, { exact: true });
  }

  /**
   * Locator for a grid column header whose text contains the given string.
   *
   * Scoped to `[data-test-header]` elements so it never matches data cells
   * that happen to contain the same word (e.g. "Project" in a "Not Invited to
   * Project" cell value).
   *
   * @param text - Text to match within a column header.
   */
  gridHeader(text: string): Locator {
    return this.mainContent
      .locator('[data-test-header]')
      .filter({ hasText: text });
  }

  /**
   * Locator for any element in the grid area containing the given text.
   * Use this to assert cell values. For column headers, prefer `gridHeader()`.
   *
   * @param text - Text to search for within the main content area.
   */
  gridText(text: string): Locator {
    return this.mainContent.getByText(text);
  }

  /**
   * Click the grid row matching the given estimate name. The grid uses a
   * single-select model — clicking a row highlights it and enables the
   * toolbar's Edit icon.
   *
   * @param name - Exact estimate name to select.
   */
  async selectRow(name: string): Promise<void> {
    await this.estimateByName(name).click();
  }

  /**
   * Open the Create Estimate modal and return a POM scoped to the dialog.
   *
   * The returned modal has already been awaited for visibility, so the test
   * can immediately call `fillForm()` without an explicit wait.
   */
  async openCreateModal(): Promise<EstimateModalPage> {
    await this.createEstimateButton.click();
    const modal = new EstimateModalPage(this.page);
    await modal.expectVisible();
    return modal;
  }

  /**
   * Select the named row, click the toolbar's Edit icon, and return a POM
   * scoped to the resulting Edit Estimate modal.
   *
   * @param name - Exact estimate name whose row should be edited.
   */
  async openEditModalFor(name: string): Promise<EstimateModalPage> {
    await this.selectRow(name);
    await this.editIconButton.click();
    const modal = new EstimateModalPage(this.page);
    await modal.expectVisible();
    return modal;
  }
}
