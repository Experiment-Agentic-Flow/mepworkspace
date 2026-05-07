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
   * Navigate directly to the projects listing page.
   *
   * @param baseUrl - The environment base URL from `envConfig.baseUrl`.
   */
  async goto(baseUrl: string): Promise<void> {
    await this.page.goto(`${baseUrl}/projects`);
  }

  /**
   * Wait for the Angular app shell and the projects grid to finish loading.
   */
  async waitForGrid(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
    await this.mainContent.waitFor({ state: "visible" });
  }

  /**
   * Locator for a project row identified by its exact name.
   *
   * @param name - The exact project name to find in the grid.
   */
  projectByName(name: string): Locator {
    return this.mainContent.getByText(name, { exact: true });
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

