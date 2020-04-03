import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimate, deleteEstimate,clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { CreateEstimatePopUpPage,EstimateMeasurementUnits,EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { openSearchWindow, addSystemAndNavigateToTakeOff } from "../../../src/libs/search/utils/search-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { searchData } from "../../../test-data/search-data/search-data";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { GroupingDropDownList } from "../../../src/libs/summary/pricedItems/pages/grouping-drop-down-list.page";

describe('Verify UK Login Create Estimate,Systems, Search, Summary, Tender', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const searchPage = new SearchPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const takeoffPage = new TakeoffPage();
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLabourPage = new CloseoutDirectLaborPage();
  const closeoutIndirectLabourPage = new CloseoutIndirectLaborPage();
  const groupingDropDownList = new GroupingDropDownList();
  
  beforeAll(async (done) => {
    await login();
    done();
  });

  it('Test001 Ensure labour units drop down and measurement units radio buttons are not displayed in create estimate screen', async () => {
    await estimatesPage.navigate();
    await clickCreateEstimateOrCreateFirstEstimateButton();
    expect(await estimatesPage.isLabourUnitsDisplayed()).toBe(false);
    expect(await estimatesPage.isMeasurementUnitsDisplayed()).toBe(false);
    await createEstimatePopUpPage.cancelEstimate();
  });

  it('Test002 Ensure default US systems not displayed in systems screen', async () => {
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.isUSDefaultSystemsDisplayed()).toBe(false);
  });

  it('Test003 Ensure default text message and US building data search (Imperial) is not displayed in Search screen', async () => {
    await addSystemAndNavigateToTakeOff();
    await openSearchWindow();
    await searchPage.hasPageLoaded();
    expect(await searchPage.isImperialItemDisplayed()).toBe(false);
    expect(await searchPage.defaultTextMessages.getText()).toContain(searchData.defaultTextMessages.defaultGridText);
    await searchPage.cancelButton.click();
  });
  
  it('Test004 Ensure only specific Groupings are displayed for UK user in Summary screen', async () => {
    await takeoffPage.navigateToSummaryPage();
    await groupingDropDownList.clickGroupSelectBox(0);
    expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(6);
    expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'System', 'Item Type', 'Manufacturer', 'Vendor','Quote']);
  });

  it('Test005 Ensure burden,fringe and total columns are not displayed in direct labour screen - Average Crew Rate', async () => {
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(0);
  }); 

  it('Test06 Ensure burden,fringe and total columns are not displayed in direct labour screen - Calculated Crew Rate', async () => {
    await closeoutDirectLabourPage.clickRateTableDropdown();
    await closeoutDirectLabourPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(0);
  }); 

  it('Test07 Ensure burden,fringe and hourly cost columns are not displayed in indirect labour screen', async () => {
    await closeoutPage.clickLaborTab();
    await closeoutPage.clickIndirectLaborStartButton();
    expect(await closeoutIndirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutIndirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutIndirectLabourPage.isHourlyCostColumnTitleDisplayed()).toBe(false);
    expect(await closeoutIndirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutIndirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutIndirectLabourPage.isHourlyCostColumnTextboxesDisplayed()).toBe(0);
  }); 

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
