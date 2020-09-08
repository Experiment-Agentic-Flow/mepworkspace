import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { openSearchWindow, createNewCustomItem, addCustomItemToTakeoff,addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { countBasedItemData } from "../../../test-data/luckins-item-data/count-based-item-data";
import { lengthBasedItemData } from "../../../test-data/luckins-item-data/length-based-item-data";
import { customItemData } from "../../../test-data/custom-item-data/custom-item-data";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";

describe('Add combination of luckins and cutom items to takeoff', () => {
  const estimateName = generateUniqueName('ticksheet e2e');
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const summaryPage = new SummaryPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([countBasedItemData.combinedSearch.system]);
    done();
  });
  it('Test01 Verify ability to add count based item to takeoff', async () => {
    await addItemsToPicklist([countBasedItemData.combinedSearch.picklistitem], [countBasedItemData.combinedSearch.searchKey], [countBasedItemData.combinedSearch.size], [countBasedItemData.combinedSearch.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, countBasedItemData.combinedSearch);
  });
  it('Test02 Verify price displayed for count based item in takeoff and summary', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff('£211.63','0.150');
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary('£211.63','0.150 hrs');
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test03 Verify ability to add length based item to takeoff', async () => {
    await addItemsToPicklist([lengthBasedItemData.combinedSearch.picklistitem], [lengthBasedItemData.combinedSearch.searchKey], [lengthBasedItemData.combinedSearch.size], [lengthBasedItemData.combinedSearch.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, lengthBasedItemData.combinedSearch);
  });
  it('Test04 Verify price displayed after adding length based item in takeoff and summary', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff('£217.61','0.150');
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary('£217.61','0.150 hrs');
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test05 Verify ability to add new custom item to takeoff', async () => {
    await openSearchWindow();
    await createNewCustomItem(customItemData.combinedSearch);
    await addCustomItemToTakeoff(customItemData.combinedSearch);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0,customItemData.combinedSearch);
  });
  it('Test06 Verify price displayed after adding custom item in takeoff and summary', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff('£417.61','400.150');
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary('£417.61','400.150 hrs');
  });
  it('Test07 Verify grid in summary screen',async()=>{
    await summaryPage.validateSummaryGrid(0,customItemData.combinedSearch,true);
    await summaryPage.validateSummaryGrid(1,lengthBasedItemData.combinedSearch);
    await summaryPage.validateSummaryGrid(2,countBasedItemData.combinedSearch);
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });  

});