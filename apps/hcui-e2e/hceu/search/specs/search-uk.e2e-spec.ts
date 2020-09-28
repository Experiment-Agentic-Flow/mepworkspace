import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { openSearchWindow, addSystemAndNavigateToTakeOff } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { TicksheetPage } from '../../../src/libs/ticksheet/pages/ticksheet.page';
import { searchData } from "../../../test-data/search-data/search-data";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';

describe('Verify UK Luckins Search E2E', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK search e2e');
  const searchPage = new SearchPage();
  const ticksheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await estimatesPage.navigate();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired );
    await secondaryNavigationPage.clickTakeoffLink();
    /*await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([searchData.searchInputData.system]);*/
    await openSearchWindow();
    done();
  });

  it('Test 001 Verify Presence of Buttons, Textbox, Pane in Search Window', async () => {
    expect(await searchPage.isImperialItemDisplayed()).toBe(false);
    expect(await searchPage.searchTextBox.isPresent()).toBe(true);
    expect(await searchPage.searchButton.isPresent()).toBe(true);
    expect(await searchPage.clearButton.isPresent()).toBe(true);
    expect(await searchPage.useSelectedItemButton.isPresent()).toBe(true);
    expect(await searchPage.cancelButton.isPresent()).toBe(true);
    expect(await searchPage.isItemDetailDisplayed()).toBe(true);
  });

  it('Test 002 Verify by default Buttons are enabled or disabled in Search Window', async () => {
    expect(await searchPage.isButtonEnabled(searchPage.searchButton)).toBe(true);
    expect(await searchPage.isButtonEnabled(searchPage.clearButton)).toBe(true);
    expect(await searchPage.isButtonEnabled(searchPage.cancelButton)).toBe(true);
    expect(await searchPage.isButtonEnabled(searchPage.createNewItemButton)).toBe(true);
    expect(await searchPage.isUseSelectedItemButtonDisabled()).toContain('true');
  });

  it('Test 003 Verify Data Column Headers in Search Window', async () => {
    expect(await searchPage.verifyColumnHeaders("UK")).toBe(true);
  });

  it('Test 004 Verify Cancel button closes Search Window', async () => {
    expect(await searchPage.closeSearchWindow()).toBe(true);
  });

  it('Test 005 Verify Clear button clears searched result content', async () => {
    await openSearchWindow();
    await searchPage.searchForAnItem(searchData.searchInputData.abd);
    await searchPage.selectFirstItemFromGrid();
    expect(await searchPage.clearSearchResults()).toBe(true);
  });

  it('Test 006 Verify Add Item to Picklist via Search Window', async () => {
    await searchPage.addItemToPicklist(searchData.searchInputData.bendSearchKey);
    expect(await searchPage.verifyItemInPicklist()).toBe(true);
    await ticksheetPage.clickCancelEditTakeoffButton();
  });

  it('Test 007 Verify Add Item to TakeOff via Search Window', async () => {
    await searchPage.addSearchedItemToTakeoff();
    expect(await searchPage.verifyMaterialPrice()).toBe(true);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });
  
}); 