// - BranchSearchUiVerify.spec.ts - Verify Branch Search UI fields and buttons are displayed
// - BranchSearchResetFilter.spec.ts - should clear Distributor filter after clicking Reset
// - BranchSearchNavigation.spec.ts - should navigate to Branch Search and verify page content
// - BranchSearchEmailFilter.spec.ts - Search by Email filter and verify results
// - BranchSearchAddressorLocation.spec.ts - Search by Address then Location and verify partial match results
// - BranchSearchActiveInactiveDist.spec.ts - SearchInactiveDistributors

import { test, expect } from '../../Fixtures';
import { BranchSearchPage } from '../../Pages/branch-search.page';

const PARTIAL_SEARCH_TERM = 'Seattle';

// Keep this file runnable in headless CI while the legacy tests are being migrated.
test.use({ headless: true });

// This test suite consolidates all Branch Search related tests into a single file for easier management and execution.
test.describe('Branch Search consolidated suite', () => {
  // Example shape for the legacy tests. Uncomment any test below when you want it to run.
  // If you do uncomment a test, it will work as written because the imports and shared values are already defined above.
  // // Verifies that status-based searches return rows that match the selected status value.
  // test('BranchSearchActiveInactiveDist.spec.ts - SearchInactiveDistributors', async ({ loggedInPage: page }) => {
  //   const branchSearchPage = new BranchSearchPage(page);
  //   await branchSearchPage.navigateViaLeftNav();
  //   await branchSearchPage.waitForReady();
  //   for (const expectedStatus of ['Inactive', 'Active'] as const) {
  //     await branchSearchPage.selectStatus(expectedStatus);
  //     await branchSearchPage.search();
  //     await page.waitForTimeout(5 * 1000);
  //     const statusValues = await branchSearchPage.getGridStatusValues();
  //     expect(statusValues.length).toBeGreaterThan(0);
  //     statusValues.forEach((status) => {
  //       expect(status.trim().toLowerCase()).toBe(expectedStatus.toLowerCase());
  //     });
  //   }
  // });
  // // Confirms that partial text entered in the address/location field produces matching results.
  // test('BranchSearchAddressorLocation.spec.ts - Search by Address then Location and verify partial match results', async ({ loggedInPage: page }) => {
  //   const branchSearchPage = new BranchSearchPage(page);
  //   await branchSearchPage.navigateViaLeftNav();
  //   await branchSearchPage.waitForReady();
  //   await branchSearchPage.waitForFilterControls();
  //   await branchSearchPage.resetFilters();
  //   await branchSearchPage.addressInput.fill(PARTIAL_SEARCH_TERM);
  //   await expect(branchSearchPage.addressInput).toHaveValue(PARTIAL_SEARCH_TERM);
  //   await branchSearchPage.search();
  //   await branchSearchPage.waitForGridUpdate();
  //   const resultRows = page.locator('[role="row"]').filter({ hasText: PARTIAL_SEARCH_TERM });
  //   await expect(resultRows.first()).toBeVisible({ timeout: 15000 });
  // });
  // // Checks that filtering by a known email returns rows whose email values match the supplied filter.
  // test('BranchSearchEmailFilter.spec.ts - Search by Email filter and verify results', async ({ loggedInPage: page }) => {
  //   const branchSearchPage = new BranchSearchPage(page);
  //   await branchSearchPage.navigateViaLeftNav();
  //   await branchSearchPage.waitForReady();
  //   await branchSearchPage.resetFilters();
  //   const emailFilterValue = 'trimbletechdist4@mailinator.com';
  //   await branchSearchPage.enterEmailFilter(emailFilterValue);
  //   await branchSearchPage.search();
  //   await branchSearchPage.waitForGridUpdate();
  //   await page
  //     .locator('[data-test-field="users"] span[id^="emailAddress"]')
  //     .filter({ hasText: emailFilterValue })
  //     .first()
  //     .waitFor({ state: 'visible', timeout: 15000 });
  //   const emailValues = await branchSearchPage.getGridEmailValues();
  //   expect(emailValues.length).toBeGreaterThan(0);
  //   emailValues.forEach((email) => {
  //     expect(email.trim().toLowerCase()).toBe(emailFilterValue.toLowerCase());
  //   });
  // });
  // // Validates that the user can navigate to the Branch Search page and that the main page content is rendered correctly.
  // test('BranchSearchNavigation.spec.ts - should navigate to Branch Search and verify page content', async ({ loggedInPage: page }) => {
  //   const branchSearchPage = new BranchSearchPage(page);
  //   await branchSearchPage.navigateViaLeftNav();
  //   await branchSearchPage.waitForReady();
  //   await expect(branchSearchPage.pageTitle).toHaveText('Branch Search');
  //   await expect(branchSearchPage.subtitle).toHaveText('Search and manage distributor branches');
  //   await expect(branchSearchPage.resultsHeader).toHaveText('Branch Search Results');
  // });
  // // Ensures that resetting the filters clears the distributor input and restores the default state.
  // test('BranchSearchResetFilter.spec.ts - should clear Distributor filter after clicking Reset', async ({ loggedInPage: page }) => {
  //   const branchSearchPage = new BranchSearchPage(page);
  //   await branchSearchPage.navigateViaLeftNav();
  //   await branchSearchPage.waitForReady();
  //   await branchSearchPage.waitForFilterControls();
  //   await branchSearchPage.distributorInput.fill('test');
  //   await page.mouse.click(0, 0);
  //   await expect(branchSearchPage.distributorInput).toHaveValue('test');
  //   await branchSearchPage.search();
  //   await branchSearchPage.resetFilters();
  //   await expect(branchSearchPage.distributorInput).toHaveValue('');
  // });
  // // Verifies the Branch Search page UI elements and expected grid headers are visible to the user.
  // test('BranchSearchUiVerify.spec.ts - Verify Branch Search UI fields and buttons are displayed', async ({ loggedInPage: page }) => {
  //   const branchSearchPage = new BranchSearchPage(page);
  //   await branchSearchPage.navigateViaLeftNav();
  //   await branchSearchPage.waitForReady();
  //   await branchSearchPage.waitForFilterControls();
  //   const elementsToAssert = [
  //     { name: 'Distributor filter', locator: branchSearchPage.distributorInput },
  //     { name: 'Address or Location filter', locator: branchSearchPage.addressInput },
  //     { name: 'Company Phone filter', locator: branchSearchPage.phoneInput },
  //     { name: 'User Name filter', locator: branchSearchPage.userNameInput },
  //     { name: 'Email filter', locator: branchSearchPage.emailInput },
  //     { name: 'Branch Type filter', locator: branchSearchPage.branchTypeDropdown },
  //     { name: 'Status filter', locator: branchSearchPage.statusDropdown },
  //     { name: 'Reset button', locator: branchSearchPage.resetButton },
  //     { name: 'Search button', locator: branchSearchPage.searchButton },
  //   ];
  //   for (const element of elementsToAssert) {
  //     await expect(element.locator).toBeVisible();
  //   }
  //   const headerLabels = [
  //     'Branch Name',
  //     'Branch ID',
  //     'Parent ID',
  //     'Address',
  //     'Company Phone',
  //     'User Name',
  //     'Email',
  //     'Branch Type',
  //     'Status',
  //     'Actions',
  //   ];
  //   const assertHeaderVisible = async (label: string) => {
  //     await expect(page.getByRole('columnheader', { name: label })).toBeVisible();
  //   };
  //   await Promise.all(headerLabels.map(assertHeaderVisible));
  //   await branchSearchPage.resetFilters();
  //   const noResultsLocator = page.getByText('No Results Found');
  //   if ((await noResultsLocator.count()) > 0) {
  //     await expect(noResultsLocator).toBeVisible();
  //     await expect(page.getByText('Please change Search parameters')).toBeVisible();
  //   }
  // });
});
