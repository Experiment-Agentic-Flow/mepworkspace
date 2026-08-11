import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class BranchSearchPage extends BasePage {
  readonly navIcon: Locator;
  readonly pageTitle: Locator;
  readonly subtitle: Locator;
  readonly resultsHeader: Locator;
  readonly statusDropdown: Locator;
  readonly distributorInput: Locator;
  readonly addressInput: Locator;
  readonly phoneInput: Locator;
  readonly userNameInput: Locator;
  readonly emailInput: Locator;
  readonly branchTypeDropdown: Locator;
  readonly resetButton: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    super(page);
    this.navIcon = page.locator('#branchSearch');
    this.pageTitle = page.locator('div.search-container span#title');
    this.subtitle = page.locator('div.search-container #subtitle');
    this.resultsHeader = page.locator('div.mep-grid-list span#title');
    this.statusDropdown = page.locator('#status');
    this.distributorInput = page.locator('input[name="distributor"]');
    this.addressInput = page.locator('input[name="address"]');
    this.phoneInput = page.locator('input[name="phone"]');
    this.userNameInput = page.locator('input[name="userName"]');
    this.emailInput = page.locator('input[name="email"]');
    this.branchTypeDropdown = page.locator('#branchType');
    this.resetButton = page.locator('#resetBtn');
    this.searchButton = page.locator('#searchBtn');
  }

  async goto(): Promise<void> {
    await this.navigateViaLeftNav();
  }

  async navigateViaLeftNav(): Promise<void> {
    await this.navIcon.waitFor({ state: 'visible', timeout: 30000 });
    await this.navIcon.click();
    await this.page.waitForURL(/branch-search/, { timeout: 30000 });
  }

  async waitForReady(): Promise<void> {
    await this.pageTitle.waitFor({ state: 'visible', timeout: 30000 });
    await this.subtitle.waitFor({ state: 'visible', timeout: 30000 });
    await this.resultsHeader.waitFor({ state: 'visible', timeout: 30000 });
  }

  async selectStatus(status: 'Active' | 'Inactive'): Promise<void> {
    // Wait for the status dropdown to be visible
    await this.statusDropdown.waitFor({ state: 'visible', timeout: 30000 });

    // Click the status dropdown to open it
    await this.statusDropdown.click();

    // Wait for the dropdown list to appear and select the exact status option.
    // DevExtreme renders the choices as role="option" items, and the previous
    // substring-based selector matched the "Inactive" option when looking for "Active".
    await this.page.getByRole('option', { name: status, exact: true }).click();
  }

  async enterEmailFilter(email: string): Promise<void> {
    await this.emailInput.waitFor({ state: 'visible', timeout: 30000 });
    await this.emailInput.fill('');
    await this.emailInput.type(email);
  }

  async resetFilters(): Promise<void> {
    await this.resetButton.waitFor({ state: 'visible', timeout: 30000 });
    await this.resetButton.click();
    await this.waitForGridUpdate();
  }

  async waitForFilterControls(): Promise<void> {
    await Promise.all([
      this.distributorInput.waitFor({ state: 'visible', timeout: 30000 }),
      this.addressInput.waitFor({ state: 'visible', timeout: 30000 }),
      this.phoneInput.waitFor({ state: 'visible', timeout: 30000 }),
      this.userNameInput.waitFor({ state: 'visible', timeout: 30000 }),
      this.emailInput.waitFor({ state: 'visible', timeout: 30000 }),
      this.branchTypeDropdown.waitFor({ state: 'visible', timeout: 30000 }),
      this.statusDropdown.waitFor({ state: 'visible', timeout: 30000 }),
      this.resetButton.waitFor({ state: 'visible', timeout: 30000 }),
      this.searchButton.waitFor({ state: 'visible', timeout: 30000 }),
    ]);
  }

  async search(): Promise<void> {
    await this.searchButton.waitFor({ state: 'visible', timeout: 30000 });
    await this.searchButton.click();
    // Wait for grid to update after search
    await this.page.waitForLoadState('networkidle');
  }

  async waitForGridUpdate(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async getGridStatusValues(): Promise<string[]> {
    // Status cells have data-test-field="companyStatus"
    const statusCells = this.page.locator('[data-test-field="companyStatus"] modus-wc-badge');
    await statusCells.first().waitFor({ state: 'visible', timeout: 30000 });
    return await statusCells.allTextContents();
  }

  async getGridEmailValues(): Promise<string[]> {
    // Email cells are rendered by the email address template component; the
    // branch search grid column uses `dataField: 'users'` for the email template.
    const emailCells = this.page.locator('[data-test-field="users"] span[id^="emailAddress"]');
    await emailCells.first().waitFor({ state: 'visible', timeout: 30000 });
    return await emailCells.allTextContents();
  }
}
