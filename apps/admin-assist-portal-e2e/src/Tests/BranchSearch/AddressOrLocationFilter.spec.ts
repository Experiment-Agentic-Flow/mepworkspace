// Test cases in descending order:
// - CONHI-T139 - BranchSearch-AddressOrLocationFilter-byState-PartialMatch
// - CONHI-T142 - BranchSearch-AddressOrLocationFilter-ByCityname
// - CONHI-T143 - BranchSearch-AddressAndStatusFilters-MultipleFields
// - CONHI-T167 - BranchSearch-AddressOrLocationFilter-byStreet-PartialMatch
// - CONHI-T168 - BranchSearch-AddressOrLocationFilter-byStreet-MultipleTerms
// - CONHI-T169 - BranchSearch-AddressOrLocationFilter-byZipCode-PartialMatch
// - CONHI-T170 - BranchSearch-AddressOrLocationFilter-byFullAddress-ExactMatch
// - (SKIP) CONHI-T171 - BranchSearch-AddressOrLocationFilter-SpecialCharacters
// - CONHI-T199 - BranchSearch-AddressOrLocationFilter-byCountry-PartialMatch
// - CONHI-T198 - BranchSearch-AddressOrLocationFilter-byZipCode-AlphanumericPostalCode

import type { Page } from '@playwright/test';
import { test, expect } from '../../Fixtures';
import { BranchSearchPage } from '../../Pages/branch-search.page';

// Constants
const ADDRESS_COLUMN_SELECTOR = '[role="gridcell"][aria-colindex="4"]';
const GRID_ROW_SELECTOR = '[role="row"]';

const normalizeAddressText = (value: string | null | undefined): string =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[.,]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Standardizes navigation into Branch Search so each test starts from the same ready state and filter controls are loaded.
const navigateToBranchSearch = async (branchSearchPage: BranchSearchPage): Promise<void> => {
  await branchSearchPage.navigateViaLeftNav();
  await branchSearchPage.waitForReady();
  await branchSearchPage.waitForFilterControls();
};

// Validates a partial, case-insensitive match in the Address column by finding a grid cell whose text contains the search term.
const assertAddressContainsText = async (page: Page, searchTerm: string): Promise<void> => {
  const addressCells = page.locator(ADDRESS_COLUMN_SELECTOR);
  const matchingAddress = addressCells.filter({ hasText: new RegExp(escapeRegExp(searchTerm), 'i') });

  await expect(matchingAddress.first()).toBeVisible({ timeout: 15000 });

  const addressText = await matchingAddress.first().textContent();
  expect(addressText?.toLowerCase()).toContain(searchTerm.toLowerCase());
};

// This test suite consolidates all Branch Search related tests into a single file for easier management and execution.
test.describe('Branch Search consolidated suite', () => {
  // CONHI-T139: Verifies that partial text entered in the Address or Location field (by state) produces matching results.
  // This test validates that the search returns rows where the Address column contains a partial match to the search term.
  test('CONHI-T139 - BranchSearch-AddressOrLocationFilter-byState-PartialMatch', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const searchTerm = 'Maine';

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Enter search term in Address or Location filter
    await branchSearchPage.addressInput.fill(searchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(searchTerm);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify partial match results in Address column
    const resultRows = page.locator(GRID_ROW_SELECTOR).filter({ hasText: searchTerm });
    await expect(resultRows.first()).toBeVisible({ timeout: 15000 });

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T142: Verifies that partial text entered in the Address or Location field (by city name) produces matching results.
  // This test validates that the search returns rows where the Address column contains a partial match to the city name.
  test('CONHI-T142 - BranchSearch-AddressOrLocationFilter-ByCityname', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const citySearchTerm = 'Seattle';

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Enter city name in Address or Location filter
    await branchSearchPage.addressInput.fill(citySearchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(citySearchTerm);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify Address column contains partial match to city name
    // Target the Address column specifically using role=gridcell and aria-colindex="4" and verify partial match
    const addressCell = page.locator('[role="gridcell"][aria-colindex="4"]').filter({ hasText: citySearchTerm });
    await expect(addressCell.first()).toBeVisible();

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T143: Verifies that entering a value in Address or Location and selecting a status returns rows that match both filters.
  test('CONHI-T143 - BranchSearch-AddressAndStatusFilters-MultipleFields', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const searchTerm = 'Seattle';
    const expectedStatus = 'Active';

    // Step 1: Login to Admin Assist
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Click Branch Search button on the left panel
    // Step 3: Enter a search term in the Address or Location field
    await branchSearchPage.addressInput.fill(searchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(searchTerm);

    // Step 4: Click the Status field and choose a status
    await branchSearchPage.selectStatus(expectedStatus);
    await expect(branchSearchPage.statusDropdown).toContainText(expectedStatus, { timeout: 15000 });

    // Step 5: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 6: Verify search results contain both the address term and the selected status in the same row
    const resultRow = page.locator('[role="row"]').filter({ hasText: searchTerm }).filter({ hasText: expectedStatus });
    await expect(resultRow.first()).toBeVisible({ timeout: 15000 });

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T167: Verifies that partial text entered in the Address or Location field (by street name) returns matching results.
  test('CONHI-T167 - BranchSearch-AddressOrLocationFilter-byStreet-PartialMatch', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const streetSearchTerm = 'Avenue';

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Enter a search term in the Address or Location filter
    await branchSearchPage.addressInput.fill(streetSearchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(streetSearchTerm);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify the search returns an address cell whose text contains the street name as a partial, case-insensitive match
    await assertAddressContainsText(page, streetSearchTerm);

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T168: Verifies that multiple search terms entered in the Address or Location field return results containing both terms.
  test('CONHI-T168 - BranchSearch-AddressOrLocationFilter-byStreet-MultipleTerms', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const multipleSearchTerms = '15092 Avenue of Science';

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Enter multiple search terms in the Address or Location filter
    await branchSearchPage.addressInput.fill(multipleSearchTerms);
    await expect(branchSearchPage.addressInput).toHaveValue(multipleSearchTerms);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify the Address column contains a partial, case-insensitive match for the full multi-term string
    await assertAddressContainsText(page, multipleSearchTerms);

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T169: Verifies that partial text entered in the Address or Location field by zip code returns matching results.
  test('CONHI-T169 - BranchSearch-AddressOrLocationFilter-byZipCode-PartialMatch', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const zipCodeSearchTerm = '80021';

    // Step 1: Navigate to Branch Search
    await branchSearchPage.navigateViaLeftNav();
    await branchSearchPage.waitForReady();
    await branchSearchPage.waitForFilterControls();

    // Step 2: Enter a search term in the Address or Location filter
    await branchSearchPage.addressInput.fill(zipCodeSearchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(zipCodeSearchTerm);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify the Address column contains a partial match to the zip code value
    await assertAddressContainsText(page, zipCodeSearchTerm);

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T170: Verifies that an exact full address entered in the Address or Location field returns an exact match result.
  test('CONHI-T170 - BranchSearch-AddressOrLocationFilter-byFullAddress-ExactMatch', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const fullAddress = '183 WEST NINTH ST, WATERLOO, IA 50702, USA';
    const normalizedExpectedAddress = normalizeAddressText(fullAddress);

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Enter exact address in the Address or Location filter
    await branchSearchPage.addressInput.fill(fullAddress);
    await expect(branchSearchPage.addressInput).toHaveValue(fullAddress);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();
    await page.waitForTimeout(5 * 1000);

    // Step 4: Verify the Address column contains the exact normalized address match, ignoring punctuation and case differences
    const addressValues = await page.locator(ADDRESS_COLUMN_SELECTOR).allTextContents();
    const normalizedAddresses = addressValues.map((value) => normalizeAddressText(value));

    expect(normalizedAddresses.some((value) => value === normalizedExpectedAddress)).toBeTruthy();

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // (SKIP - review/revise test case once special char issue fixed)
  // CONHI-T171: Verifies that special characters entered in the Address or Location field are accepted and do not break the search.
  test.skip('CONHI-T171 - BranchSearch-AddressOrLocationFilter-SpecialCharacters', async ({ loggedInPage: page }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const specialCharacters = '!@#$%^&*()_+-=';

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Enter special characters in the Address or Location filter
    await branchSearchPage.addressInput.fill(specialCharacters);
    await expect(branchSearchPage.addressInput).toHaveValue(specialCharacters);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify the search executes and the grid still loads results as it would with no filter applied
    const resultRows = page.locator(GRID_ROW_SELECTOR);
    await expect(resultRows.first()).toBeVisible({ timeout: 15000 });
    expect(await resultRows.count()).toBeGreaterThan(1);

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T199: Verifies that country values entered in the Address or Location field return results matching the country as a partial, case-insensitive value.
  test('CONHI-T199 - BranchSearch-AddressOrLocationFilter-byCountry-PartialMatch', async ({ loggedInPage: page }) => {
    const canSearchTerm = 'CAN';
    const usaSearchTerm = 'USA';
    const branchSearchPage = new BranchSearchPage(page);

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Search by country code CAN
    await branchSearchPage.addressInput.fill(canSearchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(canSearchTerm);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify the Address column contains a partial, case-insensitive match for CAN
    await assertAddressContainsText(page, canSearchTerm);

    // Step 5: Clear and search by country code USA
    await branchSearchPage.resetFilters();
    await branchSearchPage.addressInput.fill(usaSearchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(usaSearchTerm);

    // Step 6: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 7: Verify the Address column contains a partial, case-insensitive match for USA
    await assertAddressContainsText(page, usaSearchTerm);

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });

  // CONHI-T198: Verifies that an alphanumeric postal code entered in the Address or Location field returns partial match results.
  test('CONHI-T198 - BranchSearch-AddressOrLocationFilter-byZipCode-AlphanumericPostalCode', async ({
    loggedInPage: page,
  }) => {
    const branchSearchPage = new BranchSearchPage(page);
    const postalCodeSearchTerm = 'P6B';

    // Step 1: Navigate to Branch Search
    await navigateToBranchSearch(branchSearchPage);

    // Step 2: Enter a Canadian alphanumeric postal code in the Address or Location filter
    await branchSearchPage.addressInput.fill(postalCodeSearchTerm);
    await expect(branchSearchPage.addressInput).toHaveValue(postalCodeSearchTerm);

    // Step 3: Click Search button
    await branchSearchPage.search();
    await branchSearchPage.waitForGridUpdate();

    // Step 4: Verify the Address column contains the postal code as a partial, case-insensitive match instead of requiring exact equality.
    await assertAddressContainsText(page, postalCodeSearchTerm);

    // Clean up: Reset filters for next test
    await branchSearchPage.resetFilters();
  });
});
