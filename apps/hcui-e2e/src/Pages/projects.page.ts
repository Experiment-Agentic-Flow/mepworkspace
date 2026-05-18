import { expect, type Page, type Locator } from "@playwright/test";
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

  /**
   * Navigate to the estimates listing for a specific project. Mirrors the
   * real user gesture HCUI uses: open `/projects`, double-click the row, let
   * `ProjectsComponent.onChildGridRowDblClick` dispatch `selectProject(id)`
   * and then `router.navigateByUrl('/<id>/estimates')`. Direct
   * `page.goto('/<id>/estimates')` skips `selectProject()` and lands on a
   * route guard that can redirect away before the grid renders.
   *
   * @param projectId - Connect project id to open.
   * @param projectName - Exact project name as it appears in the grid; used
   *   to locate the row before the double-click.
   */
  async goToProjectEstimates(
    projectId: string,
    projectName: string
  ): Promise<void> {
    if (!projectId) {
      throw new Error(
        "[ProjectsPage] goToProjectEstimates requires a non-empty projectId."
      );
    }
    if (!projectName) {
      throw new Error(
        "[ProjectsPage] goToProjectEstimates requires a non-empty projectName."
      );
    }

    await this.goto();
    // The Trimble Connect `/tc/api/2.0/projects` listing can lag a few
    // seconds behind a freshly-created project, especially when the test
    // user already has many projects. Poll-and-reload the page up to six
    // times (≈90 s total) until the row appears.
    const row = this.projectByName(projectName);
    let visible = false;
    for (let attempt = 1; attempt <= 6 && !visible; attempt++) {
      try {
        await row.waitFor({ state: "visible", timeout: 15_000 });
        visible = true;
      } catch {
        if (attempt < 6) {
          await this.goto();
        }
      }
    }
    if (!visible) {
      throw new Error(
        `[ProjectsPage] Project "${projectName}" (id=${projectId}) did not ` +
          `appear in the /projects grid after 6 reload attempts. The Connect ` +
          `projects-listing API may be lagging behind the create.`
      );
    }
    // DevExtreme Resiliency: wait for LoadPanel, then Prime & Execute
    await expect(this.page.locator('.dx-loadpanel')).not.toBeVisible({ timeout: 15_000 });
    await row.scrollIntoViewIfNeeded();
    await row.hover();
    await row.dblclick({ delay: 100 });
    await this.page.waitForURL(`**/${projectId}/estimates`, {
      timeout: 30_000,
    });
  }

  /**
   * From the project's estimates listing, double-click the named estimate
   * row to open it. Mirrors the user gesture in HON-38253 Step 2 ("Double-
   * click on the Estimate"). Relies on `mep-estimate-grid`'s row-double-
   * click handler dispatching `loadAndSelectEstimate`, which then triggers
   * the orchestration effect to `router.navigate(['drawings'])` and the
   * drawings resolver to settle on either `/estimate-takeoff` (if the
   * estimate has digital drawings) or `/graphical-takeoff` (if it does
   * not). Newly-seeded estimates have no drawings, so the resolver lands
   * on `/graphical-takeoff` first; `EstimatePage.waitForReady()` handles
   * the takeoff-options interstitial in that flow.
   *
   * The grid container (`#estimateGrid`) only renders once the estimates
   * list resolves and `hasEstimates` is true. We wait on the grid's
   * parent (`#estimateViewContainer`, always present) and then on the
   * named row directly so the resolver gets up to 30 s to settle even
   * when the seeded estimate is the first row in an otherwise-empty
   * project.
   *
   * @param name - Exact estimate name whose row should be opened.
   */
  async goToEstimate(name: string): Promise<void> {
    await this.page
      .locator("#estimateViewContainer")
      .waitFor({ state: "visible", timeout: 30_000 });

    // The takeoff suite does not exercise this path (it lands on
    // `/all-estimates` and uses `AllEstimatesPage.goToEstimate`).
    // We mirror the same `BasePage.resilientDblClickRow` recipe inline
    // here — `focus()` + `dblclick({ force: true, delay: 100 })` —
    // because `ProjectsPage` deliberately does NOT extend `BasePage`
    // (the projects grid predates the BasePage Phase-4 refactor). The
    // `force: true` is critical: it skips Playwright's pointer-event
    // interception check so the DevExtreme spinner overlay cannot
    // swallow the second click, matching the hardened path in
    // `BasePage.resilientDblClickRow`. TODO: once the projects grid
    // is migrated to extend `BasePage`, replace this inline recipe
    // with a single `this.resilientDblClickRow(...)` call.
    const row = this.page
      .locator("#estimateGrid .dx-data-row")
      .filter({ hasText: name })
      .first();
    await row.waitFor({ state: "visible", timeout: 30_000 });

    const takeoffLanded = this.page.waitForURL(
      (url) =>
        /\/(estimate-takeoff|graphical-takeoff|takeoff-options|estimate-landing-page)/.test(
          url.pathname
        ),
      { timeout: 60_000 }
    );

    // DevExtreme Resiliency: wait for LoadPanel, then Prime & Execute
    await expect(this.page.locator('.dx-loadpanel')).not.toBeVisible({ timeout: 15_000 });
    await row.scrollIntoViewIfNeeded();
    await row.hover();
    await row.focus();
    await row.dblclick({ force: true, delay: 100 });

    await takeoffLanded;
  }
}
