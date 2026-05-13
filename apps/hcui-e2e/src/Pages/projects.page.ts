import { type Page, type Locator } from "@playwright/test";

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

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.locator("#mainContent");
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
}

