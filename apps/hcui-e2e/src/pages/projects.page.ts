import { type Page, type Locator } from "@playwright/test";
import { ProjectModalPage } from "./project-modal.page";

/**
 * Page Object Model for the Projects listing page (/projects).
 *
 * Selector strategy:
 *   Uses semantic locators scoped to the main content area (#mainContent),
 *   making assertions resilient to markup changes.
 */
export class ProjectsPage {
  readonly page: Page;

  /** Present in the DOM only after Angular and mep-layout have fully bootstrapped. */
  readonly mainContent: Locator;

  /** Data grid toolbar — the labelled wrapper around the action buttons. */
  readonly gridToolbar: Locator;

  /** Top-right "Create Project" button that opens the Create Project modal. */
  readonly createProjectButton: Locator;

  /**
   * Pencil icon in the grid toolbar; only enabled once a row is selected.
   *
   * FIXME (locator-priority deviation): the HCUI app does not yet expose an
   * `aria-label` on this button, so it is unreachable by
   * `getByRole('button', { name: 'Edit' })`. As a temporary workaround we
   * scope to the labelled `toolbar "Data grid toolbar"` and select
   * positionally — the toolbar's button order is fixed:
   *   index 0: "Create Estimate"
   *   index 1: "delete"
   *   index 2: "" (the pencil edit icon - this one)
   *   index 3: "Create Project"
   *
   * Positional selectors are NOT in the project's documented locator
   * priority hierarchy (Static IDs / data-testid > getByRole/Label/Text).
   * They will silently misbind if the toolbar order ever changes.
   *
   * TODO: file a follow-up ticket on the HCUI app to add
   * `aria-label="Edit"` (or `data-testid="edit-project-btn"`) to the
   * toolbar pencil button, then switch this locator to a named lookup
   * (`getByRole('button', { name: 'Edit' })`) and remove this FIXME.
   *
   * Current placement confirmed via Playwright ARIA snapshot.
   */
  readonly editIconButton: Locator;

  /** Trash icon in the grid toolbar; only enabled once a row is selected. */
  readonly deleteIconButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.locator("#mainContent");
    // "Data grid toolbar" is only present when the grid has rows. On the
    // empty state the toolbar is unnamed with just Create Estimate + Create
    // Project, so locators that depend on edit / delete actions must scope
    // to this named toolbar and tests must ensure rows exist first.
    this.gridToolbar = this.mainContent.getByRole("toolbar", {
      name: "Data grid toolbar",
    });
    // The Create Project button exists in BOTH the empty-state toolbar and
    // the labelled data-grid toolbar, so scope it to mainContent rather
    // than the named toolbar.
    this.createProjectButton = this.mainContent.getByRole("button", {
      name: "Create Project",
      exact: true,
    });
    // The delete icon renders its icon-font character as the accessible
    // text "delete" (lowercase). Match exactly to avoid colliding with
    // future buttons whose names contain the word.
    this.deleteIconButton = this.gridToolbar.getByRole("button", {
      name: "delete",
      exact: true,
    });
    this.editIconButton = this.gridToolbar.getByRole("button").nth(2);
  }

  /**
   * Navigate directly to the projects listing page and wait for the grid data
   * to be returned by the API.
   *
   * Registering waitForResponse before page.goto ensures the listener is in
   * place before the Angular app fires its GET /projects XHR, avoiding the
   * race condition that would occur if the two were called sequentially.
   *
   * Relies on the `baseURL` set in playwright.config.ts for the active project.
   */
  async goto(): Promise<void> {
    const projectsDataLoaded = this.page.waitForResponse(
      (resp) =>
        resp.url().includes("/tc/api/2.0/projects") &&
        resp.request().method() === "GET" &&
        resp.status() === 200,
      { timeout: 30_000 }
    );
    await Promise.all([
      this.page.goto("/projects"),
      projectsDataLoaded,
    ]);
  }

  /**
   * Wait for the main content area to be visible — a lightweight guard that
   * confirms Angular has bootstrapped and rendered the page shell.
   * Call after goto() for belt-and-suspenders assurance before asserting.
   */
  async waitForGrid(): Promise<void> {
    await this.mainContent.waitFor({ state: "visible" });
  }

  /**
   * Locator for a project row identified by its exact name.
   *
   * @param name - The exact project name to find in the grid.
   */
  projectByName(name: string): Locator {
    return this.mainContent
      .locator('[data-test-field="name"]')
      .getByText(name, { exact: true });
  }

  /**
   * Locator for any element in the grid area containing the given text.
   * Use this to assert additional fields (description, dates, etc.).
   *
   * @param text - Text to search for within the grid.
   */
  gridText(text: string): Locator {
    return this.mainContent.getByText(text);
  }

  /**
   * Click the grid row matching the given project name. The grid uses a
   * single-select model — clicking a row highlights it and enables the
   * toolbar's Edit and Delete icons.
   *
   * @param name - Exact project name to select.
   */
  async selectRow(name: string): Promise<void> {
    await this.projectByName(name).click();
  }

  /**
   * Open the Create Project modal and return a POM scoped to the dialog.
   *
   * The returned modal has already been awaited for visibility, so the test
   * can immediately call `fillForm()` without an explicit wait.
   */
  async openCreateModal(): Promise<ProjectModalPage> {
    await this.createProjectButton.click();
    const modal = new ProjectModalPage(this.page);
    await modal.expectVisible();
    return modal;
  }

  /**
   * Select the named row, click the toolbar's Edit icon, and return a POM
   * scoped to the resulting Edit Project modal.
   *
   * The grid's Edit icon is disabled until a row is selected, so this method
   * always performs the selection first.
   *
   * @param name - Exact project name whose row should be edited.
   */
  async openEditModalFor(name: string): Promise<ProjectModalPage> {
    await this.selectRow(name);
    await this.editIconButton.click();
    const modal = new ProjectModalPage(this.page);
    await modal.expectVisible();
    return modal;
  }
}
