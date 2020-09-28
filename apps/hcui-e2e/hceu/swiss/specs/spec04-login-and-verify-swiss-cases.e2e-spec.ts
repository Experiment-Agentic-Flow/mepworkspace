import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CreateEstimatePopUpPage, EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { systemsData } from "../../../test-data/systems/systems-data";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { GroupingDropDownList } from "../../../src/libs/summary/pricedItems/pages/grouping-drop-down-list.page";
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { openSwissSearchWindow, addSystemAndNavigateToTakeOff } from "../../../src/libs/search/utils/search-helper.util";
import { searchData } from "../../../test-data/search-data/search-data";
import { CreateNewItemPopUpPage } from '../../../src/libs/takeoff-ticksheet/pages/createNewItemPopUp.page';
import { DuplicateEstimatePopUpPage } from '../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { EstimateSetupPage } from '../../../src/libs/estimate-setup/pages/estimate-setup.page';

describe('Verify Swiss Login', () => {
  const estimateName = generateUniqueName('Swiss login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLabourPage = new CloseoutDirectLaborPage();
  const closeoutIndirectLabourPage = new CloseoutIndirectLaborPage();
  const tickSheetPage = new TicksheetPage();
  const summaryPage = new SummaryPage();
  const groupingDropDownList = new GroupingDropDownList();
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();
  const searchPage = new SearchPage();
  const ticksheetPage = new TicksheetPage();
  const estimatesPage = new EstimatesPage();
  const estimateSetupPage = new EstimateSetupPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const duplicateEstimatePopUpPage = new DuplicateEstimatePopUpPage();
  
  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    done();
  });

  it('Test01 Ensure Schedule Items is not displayed', async () => {
    expect(await estimateSetupPage.estimateSetUpLink.isPresent()).toBe(false);
    expect(await estimateSetupPage.scheduleItemsLink.isPresent()).toBe(false);
  });

  /*it('Test02 Ensure default US Systems are not displayed in Systems screen (for time being)', async () => {
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.isUSDefaultSystemsDisplayed()).toBe(false);
  });

  it('Test03 Ensure default UK specific Systems are displayed in Systems screen (for time being)', async () => {
    await systemsPage.clickAddSystemButton();
    await systemsPage.clickSelectSystemDropdown();
    expect(await systemsPage.getAllSystems()).toEqual(systemsData.swissSystems);
    await systemsPage.clickCancelSystemButton();
  }); */

  it('Test04 Ensure Size Column is not displayed when adding items to takeoff and in takeoff grid', async () => {
    //await addSystemAndNavigateToTakeOff([searchData.searchInputData.swissSystem]);
    await secondaryNavigationPage.clickTakeoffLink();
    expect(await tickSheetPage.isSizeColumnDisplayedInGrid()).toBe(false);
    await tickSheetPage.clickStartTakeoffButton();
    expect(await tickSheetPage.isSizeColumnDisplayedWhileTakeoff()).toBe(false);
    await tickSheetPage.clickCancelTakeoffButton();
  });

  it('Test05 Ensure Size One,Size Two,Size Three drop down are not displayed in Create New Item Pop up', async () => {
    await openSwissSearchWindow();
    await searchPage.hasPageLoaded();
    await searchPage.clickCreateNewItemButton();
    expect(await createNewItemPopUpPage.isSizeOneComboDisplayed()).toBe(false);
    expect(await createNewItemPopUpPage.isSizeTwoComboDisplayed()).toBe(false);
    expect(await createNewItemPopUpPage.isSizeThreeComboDisplayed()).toBe(false);
    await createNewItemPopUpPage.clickCancelCreateNewItemButton();
    await tickSheetPage.clickNextSummaryButton();
  });

  it('Test06 Ensure Item Type and Size columns are not displayed in Summary page', async () => {
    await summaryPage.hasPageLoaded();
    expect(await summaryPage.getAllColumnHeaders().count()).toEqual(13);
    expect(await summaryPage.isItemTypeColumnDisplayed()).toBe(false);
    expect(await summaryPage.isSizeColumnDisplayed()).toBe(false);
  });

  it('Test07 Ensure only specific Groupings are displayed for Swiss user in Summary screen', async () => {
    await groupingDropDownList.clickGroupSelectBox(0);
    expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(4);
    expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'Manufacturer', 'Supplier','Quote']);
  });

  it('Test08 Ensure cost, burden, total columns are displayed and fringe is not displayed in Direct Labour screen - Average Crew Rate', async () => {
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLabourPage.isCostColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isCostColumnTextboxesDisplayed()).toBe(1);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(1);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(1);
  }); 

  it('Test09 Ensure description, quantity, cost, burden, total columns are displayed and fringe is not displayed in Direct Labour screen -  Calculated Crew Rate', async () => {
    await closeoutDirectLabourPage.clickRateTableDropdown();
    await closeoutDirectLabourPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLabourPage.isDescriptionColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isQuantityColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isCostColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(true);
    expect(await closeoutDirectLabourPage.isDescriptionColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isQuantityColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isCostColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(3);
  }); 

  it('Test10 Ensure burden,fringe and hourly cost columns are not displayed in Indirect Labour screen', async () => {
    await closeoutPage.clickLaborTab();
    await closeoutPage.clickIndirectLaborStartButton();
    expect(await closeoutIndirectLabourPage.isHoursColumnTitleDisplayed()).toBe(true);
    expect(await closeoutIndirectLabourPage.isCostColumnTitleDisplayed()).toBe(true);
    expect(await closeoutIndirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(true);
    expect(await closeoutIndirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutIndirectLabourPage.isHourlyCostColumnTitleDisplayed()).toBe(true);
    expect(await closeoutIndirectLabourPage.isTotalColumnTitleDisplayed()).toBe(true);
    expect(await closeoutIndirectLabourPage.isHoursColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutIndirectLabourPage.isCostColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutIndirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutIndirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutIndirectLabourPage.isHourlyCostColumnTextboxesDisplayed()).toBe(3);
    expect(await closeoutIndirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(3);
    await secondaryNavigationPage.clickEstimateLink(estimateName);
  });

  it('Test 011 Ensure Schedule Items, Labor Units are not displayed and Systems, Closeout / Tender Information are displayed for Swiss user in Duplicate Estimate UI', async () => {
    await estimatesPage.openDuplicateEstimatePopUp(estimateName);
    expect(await duplicateEstimatePopUpPage.isScheduleItemsBoxDisplayed()).toBe(false);
    expect(await duplicateEstimatePopUpPage.isSystemsBoxDisplayed()).toBe(false);
    expect(await duplicateEstimatePopUpPage.isCloseoutBoxDisplayed()).toBe(true);
    expect(await duplicateEstimatePopUpPage.isLaborUnitsBoxDisplayed()).toBe(false);
    await createEstimatePopUpPage.cancelDuplicateEstimate();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  }); 

}); 

