import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist, addLuckinsItemToTakeoff } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { countBasedItemData } from "../../../test-data/luckins-item-data/count-based-item-data";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";

describe('Add count based luckins Items to takeoff', () => {
  const estimateName = generateUniqueName('count based item e2e');
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const summaryPage = new SummaryPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([countBasedItemData.countBasedSearch1.system]);
    done();
  });
  it('Test01 Verify ability to add count based item to takeoff', async () => {
    await addItemsToPicklist([countBasedItemData.countBasedSearch1.picklistitem], [countBasedItemData.countBasedSearch1.searchKey], [countBasedItemData.countBasedSearch1.size], [countBasedItemData.countBasedSearch1.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, countBasedItemData.countBasedSearch1);
  });
  it('Test02 Verify price displayed for count based item in takeoff and summary', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(countBasedItemData.countBasedSearch1.footerMaterial,countBasedItemData.countBasedSearch1.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(countBasedItemData.countBasedSearch1.footerMaterial,countBasedItemData.countBasedSearch1.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test03 Verify ability to add another count based items to takeoff', async () => {
    await addItemsToPicklist([countBasedItemData.countBasedSearch2.picklistitem], [countBasedItemData.countBasedSearch2.searchKey], [countBasedItemData.countBasedSearch2.size], [countBasedItemData.countBasedSearch2.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, countBasedItemData.countBasedSearch2);
  });
  it('Test04 Verify price displayed in takeoff and summary after adding another count based item to takeoff', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(countBasedItemData.countBasedSearch2.footerMaterial,countBasedItemData.countBasedSearch2.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(countBasedItemData.countBasedSearch2.footerMaterial,countBasedItemData.countBasedSearch2.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test05 Verify ability to add same count based luckins items again to takeoff', async () => {
    await addLuckinsItemToTakeoff([countBasedItemData.countBasedSearch3.picklistitem], [countBasedItemData.countBasedSearch3.itemName], [countBasedItemData.countBasedSearch3.size], [countBasedItemData.countBasedSearch3.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, countBasedItemData.countBasedSearch3);
  });
  it('Test06 Verify price displayed in takeoff and summary after adding existing item to takeoff', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(countBasedItemData.countBasedSearch3.footerMaterial,countBasedItemData.countBasedSearch3.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(countBasedItemData.countBasedSearch3.footerMaterial,countBasedItemData.countBasedSearch3.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test07 Verify ability to add different count based luckins items to to different picklist item', async () => {
    await addItemsToPicklist([countBasedItemData.countBasedSearch4.picklistitem], [countBasedItemData.countBasedSearch4.searchKey], [countBasedItemData.countBasedSearch4.size], [countBasedItemData.countBasedSearch4.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, countBasedItemData.countBasedSearch4);
  });
  it('Test08 Verify price displayed in takeoff and summary after adding different count based item to takeoff ', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(countBasedItemData.countBasedSearch4.footerMaterial,countBasedItemData.countBasedSearch4.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(countBasedItemData.countBasedSearch4.footerMaterial,countBasedItemData.countBasedSearch4.footerLabour+" hrs");
  });
  it('Test09 Verify grid in summary screen',async()=>{
    await summaryPage.validateSummaryGrid(0,countBasedItemData.countBasedSearch2);
    await summaryPage.validateSummaryGrid(1,countBasedItemData.countBasedSearch4);
    await summaryPage.validateSummaryGrid(2,countBasedItemData.countBasedSearch1);
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });
});