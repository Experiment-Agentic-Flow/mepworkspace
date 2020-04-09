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
import { ukSystemsData } from "../../../test-data/systems/uk-systems-data";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { CloseoutSubcontractorsPage } from "../../../src/libs/closeout/pages/closeout-subcontractors.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";
import { GroupingDropDownList } from "../../../src/libs/summary/pricedItems/pages/grouping-drop-down-list.page";

describe('Verify UK Login in Create Estimate, Systems, Search, Summary', () => {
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
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const closeoutSubcontractorsPage = new CloseoutSubcontractorsPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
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

  it('Test002 Ensure default US Systems not displayed in Systems screen', async () => {
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.isUSDefaultSystemsDisplayed()).toBe(false);
  });

  it('Test003 Ensure default UK specific Systems are displayed in Systems screen', async () => {
    await systemsPage.clickAddSystemButton();
    await systemsPage.clickSelectSystemDropdown();
    expect(await systemsPage.getAllSystems()).toEqual(ukSystemsData.systems);
    await systemsPage.clickCancelSystemButton();
  });

  it('Test004 Ensure default text message and US building data search (Imperial) is not displayed in Search screen', async () => {
    await addSystemAndNavigateToTakeOff();
    await openSearchWindow();
    await searchPage.hasPageLoaded();
    expect(await searchPage.isImperialItemDisplayed()).toBe(false);
    expect(await searchPage.defaultTextMessages.getText()).toContain(searchData.defaultTextMessages.defaultGridText);
    await searchPage.cancelButton.click();
  });
  
  it('Test005 Ensure only specific Groupings are displayed for UK user in Summary screen', async () => {
    await takeoffPage.navigateToSummaryPage();
    await groupingDropDownList.clickGroupSelectBox(0);
    expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(6);
    expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'System', 'Item Type', 'Manufacturer', 'Vendor','Quote']);
  }); 

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  }); 

}); 
