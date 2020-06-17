import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits,EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { openSearchWindow, addSystemAndNavigateToTakeOff, createNewCustomItem, addCustomItemToTakeoff,addExistingCustomItemToTakeoff } from "../../../src/libs/search/utils/search-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { CloseoutSubcontractorsPage } from "../../../src/libs/closeout/pages/closeout-subcontractors.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";
import { ukSystemsData } from "../../../test-data/systems/uk-systems-data";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { GroupingDropDownList } from "../../../src/libs/summary/pricedItems/pages/grouping-drop-down-list.page";
import { SearchAndCreateNewItemPopUpPage } from '../../../src/libs/ticksheet/pages/searchAndCreateNewItemPopUp.page';
import { CreateNewItemPopUpPage } from '../../../src/libs/ticksheet/pages/createNewItemPopUp.page';
import { SearchPage } from '../../../src/libs/search/pages/search.page';
import { searchData } from "../../../test-data/search-data/search-data";
import { customItemData } from "../../../test-data/custom-item-data/custom-item-data";
import { browser } from 'protractor';

describe('Verify Swiss Login', () => {
  const estimateName = generateUniqueName('Swiss login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLabourPage = new CloseoutDirectLaborPage();
  const closeoutIndirectLabourPage = new CloseoutIndirectLaborPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const closeoutSubcontractorsPage = new CloseoutSubcontractorsPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
  const tickSheetPage = new TicksheetPage();
  const takeoffPage = new TakeoffPage();
  const summaryPage = new SummaryPage();
  const groupingDropDownList = new GroupingDropDownList();
  const searchAndCreateNewItemPopUp = new SearchAndCreateNewItemPopUpPage();
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();
  const searchPage = new SearchPage();
  
  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([searchData.searchInputData.system]);
    done();
  });

  it('Test01 Verify Swiss Currency format separator in Takeoff grid and footer total', async () => {
    await createNewCustomItem(customItemData.swissItem);
    await addCustomItemToTakeoff(customItemData.swissItem);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0,customItemData.swissItem);
    await takeoffPage.validateTotalPriceLabourInTakeoff(customItemData.swissItem.footerMaterial,customItemData.swissItem.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
  });

  it('Test02 Verify Swiss Currency format separator in Summary grid and footer total', async () => {
    await summaryPage.validateSummaryGrid(0,customItemData.swissItem,true);
    await summaryPage.validateTotalPriceLabourInSummary(customItemData.swissItem.footerMaterial,customItemData.swissItem.footerLabour+" hrs");
    await secondaryNavigationPage.clickCloseoutLink();
  });

  it('Test03 Verify Swiss Currency format separator in Tender and footer total', async () => {
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toContain(customItemData.swissItem.footerMaterial);
    expect(await closeoutFinalPricingPage.getMaterialTotal()).toContain(customItemData.swissItem.footerMaterial);
    expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(customItemData.swissItem.footerMaterial);
  });


  afterAll(async (done) => {
    //await deleteEstimate(estimateName);
    done();
  }); 

}); 

