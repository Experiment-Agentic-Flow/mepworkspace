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

  it('Test002 Ensure default US Systems not displayed and UK specific Systems are displayed in Systems screen', async () => {
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.isUSDefaultSystemsDisplayed()).toBe(false);
    await systemsPage.clickAddSystemButton();
    await systemsPage.clickSelectSystemDropdown();
    expect(await systemsPage.getAllSystems()).toEqual(ukSystemsData.systems);
    await systemsPage.clickCancelSystemButton();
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

  it('Test005 Ensure burden,fringe and total columns are not displayed in Direct Labour screen - Average Crew Rate & Calculated Crew Rate', async () => {
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickDirectLaborStartButton();
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(0);

    await closeoutDirectLabourPage.clickRateTableDropdown();
    await closeoutDirectLabourPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isTotalColumnTitleDisplayed()).toBe(false);
    expect(await closeoutDirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutDirectLabourPage.isTotalColumnTextboxesDisplayed()).toBe(0);
  }); 

  it('Test006 Ensure burden,fringe and hourly cost columns are not displayed in Indirect Labour screen', async () => {
    await closeoutPage.clickLaborTab();
    await closeoutPage.clickIndirectLaborStartButton();
    expect(await closeoutIndirectLabourPage.isBurdenColumnTitleDisplayed()).toBe(false);
    expect(await closeoutIndirectLabourPage.isFringeColumnTitleDisplayed()).toBe(false);
    expect(await closeoutIndirectLabourPage.isHourlyCostColumnTitleDisplayed()).toBe(false);
    expect(await closeoutIndirectLabourPage.isBurdenColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutIndirectLabourPage.isFringeColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutIndirectLabourPage.isHourlyCostColumnTextboxesDisplayed()).toBe(0);
  }); 

  it('Test007 Ensure tax and overhead columns are not displayed in Prelims screen', async () => {
    await closeoutPage.clickRentalEquipmentTab();
    expect(await closeoutRentalEquipmentPage.isTaxColumnTitleDisplayed()).toBe(false);
    expect(await closeoutRentalEquipmentPage.isOverheadColumnTitleDisplayed()).toBe(false);
    expect(await closeoutRentalEquipmentPage.isTaxColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutRentalEquipmentPage.isOverheadColumnTextboxesDisplayed()).toBe(0);
  });
  
  it('Test008 Ensure tax and overhead columns are not displayed in Overheads screen', async () => {
    await closeoutPage.clickGeneralExpensesTab();
    expect(await closeoutGeneralExpensesPage.isTaxColumnTitleDisplayed()).toBe(false);
    expect(await closeoutGeneralExpensesPage.isOverheadColumnTitleDisplayed()).toBe(false);
    expect(await closeoutGeneralExpensesPage.isTaxColumnTextboxesDisplayed()).toBe(0);
    expect(await closeoutGeneralExpensesPage.isOverheadColumnTextboxesDisplayed()).toBe(0);
  });

  it('Test009 Ensure tax, overhead are not displayed and Markup is displayed in Sub-Contractors screen', async () => {
    await closeoutPage.clickSubContractorsTab();
    await closeoutSubcontractorsPage.clickAddSubcontractorGroupButton();
    expect(await closeoutSubcontractorsPage.isTaxTitleDisplayed()).toBe(false);
    expect(await closeoutSubcontractorsPage.isOverheadTitleDisplayed()).toBe(false);
    expect(await closeoutSubcontractorsPage.isMarkupTitleDisplayed()).toBe(true);
    expect(await closeoutSubcontractorsPage.isTaxTextboxDisplayed()).toBe(false);
    expect(await closeoutSubcontractorsPage.isOverheadTextboxDisplayed()).toBe(false);
    expect(await closeoutSubcontractorsPage.isMarkupTextboxDisplayed()).toBe(true);
  });

  it('Test010 Ensure tax, overhead are not displayed and Markup, Adjustments are displayed in Final Pricing screen', async () => {
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.isMaterialTaxTextboxDisplayed()).toBe(false);
    expect(await closeoutFinalPricingPage.isMaterialOverheadTextboxDisplayed()).toBe(false);
    expect(await closeoutFinalPricingPage.isMaterialMarkupTextboxDisplayed()).toBe(true);
    expect(await closeoutFinalPricingPage.isLaborTaxTextboxDisplayed()).toBe(false);
    expect(await closeoutFinalPricingPage.isLaborOverheadTextboxDisplayed()).toBe(false);
    expect(await closeoutFinalPricingPage.isLaborMarkupTextboxDisplayed()).toBe(true);
    expect(await closeoutFinalPricingPage.isRentalEquipmentsAdjustmentsTextboxDisplayed()).toBe(true);
    expect(await closeoutFinalPricingPage.isGeneralExpensesAdjustmentsTextboxDisplayed()).toBe(true);
    expect(await closeoutFinalPricingPage.isSubcontractorsAdjustmentsTextboxDisplayed()).toBe(true);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  }); 

}); 
