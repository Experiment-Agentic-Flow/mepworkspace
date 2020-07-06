import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { createNewCustomItem, addCustomItemToTakeoff,addSystemAndNavigateToTakeOff,addExistingCustomItemToTakeoff, openSearchWindow } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { customItemData } from "../../../test-data/custom-item-data/custom-item-data";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CreateNewItemPopUpPage } from '../../../src/libs/takeoff-ticksheet/pages/createNewItemPopUp.page';
import { SearchAndCreateNewItemPopUpPage } from '../../../src/libs/takeoff-ticksheet/pages/searchAndCreateNewItemPopUp.page';
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { SearchPage } from '../../../src/libs/search/pages/search.page';

describe('Verify Adding Custom Item to Takeoff', () => {
  const estimateName = generateUniqueName('custom item e2e');
  const createNewItemPopUpPage = new CreateNewItemPopUpPage();
  const searchPage = new SearchPage();
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const summaryPage = new SummaryPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired );
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([customItemData.test1.system]);
    done();
  });
  it('Test01 Verify ability to add new custom item to takeoff', async () => {
    await openSearchWindow();
    await createNewCustomItem(customItemData.test1);
    await addCustomItemToTakeoff(customItemData.test1);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0,customItemData.test1);
  });
  it('Test02 Verify price displayed for custom item in takeoff and summary', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(customItemData.test1.footerMaterial,customItemData.test1.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(customItemData.test1.footerMaterial,customItemData.test1.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test03 Verify ability to add another new custom item to takeoff', async () => {
    await openSearchWindow();
    await createNewCustomItem(customItemData.test2);
    await addCustomItemToTakeoff(customItemData.test2);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0,customItemData.test2);
  });
  it('Test04 Verify price displayed in takeoff and summary after adding another custom item to takeoff', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(customItemData.test2.footerMaterial,customItemData.test2.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(customItemData.test2.footerMaterial,customItemData.test2.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test05 Verify ability to add same custom item again to takeoff', async () => {
    await addExistingCustomItemToTakeoff(customItemData.test3);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, customItemData.test3);
  });
  it('Test06 Verify price displayed in takeoff and summary after adding existing custom item to takeoff', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(customItemData.test3.footerMaterial,customItemData.test3.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(customItemData.test3.footerMaterial,customItemData.test3.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test07 Verify ability to add new custom item to takeoff with different size and same item name', async () => {
    await openSearchWindow();
    await createNewCustomItem(customItemData.test4);
    await addCustomItemToTakeoff(customItemData.test4);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0,customItemData.test4);
    await takeoffPage.validateTotalPriceLabourInTakeoff(customItemData.test4.footerMaterial,customItemData.test4.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(customItemData.test4.footerMaterial,customItemData.test4.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test08 Verify ability to add new custom item to takeoff with same size and same item name', async () => {
    await openSearchWindow();
    await createNewCustomItem(customItemData.test5);
    await addCustomItemToTakeoff(customItemData.test5);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0,customItemData.test5);
    await takeoffPage.validateTotalPriceLabourInTakeoff(customItemData.test5.footerMaterial,customItemData.test5.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(customItemData.test5.footerMaterial,customItemData.test5.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test09 Verify inability to create custom item leaving item name field blank', async () => {
    await tickSheetPage.clickStartTakeoffButton();
    await tickSheetPage.clickSearchAndCreateItemLink();
    await searchPage.clickCreateNewItemButton();
    expect(await createNewItemPopUpPage.clickCreateNewButtonAndValidateText()).toContain(customItemData.validationMessage);
    await createNewItemPopUpPage.clickCancelCreateNewItemButton();
    await tickSheetPage.clickNextSummaryButton();
  });
  it('Test10 Verify grid in summary screen',async()=>{
    await summaryPage.validateSummaryGrid(0,customItemData.test2,true);
    await summaryPage.validateSummaryGrid(1,customItemData.test4,true);
    await summaryPage.validateSummaryGrid(2,customItemData.test1,true);
    await summaryPage.validateSummaryGrid(3,customItemData.test5,true);
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  }); 
  
}); 