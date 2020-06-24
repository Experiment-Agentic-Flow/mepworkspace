import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist, addLuckinsItemToTakeoff } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { lengthBasedItemData } from "../../../test-data/luckins-item-data/length-based-item-data";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";

describe('Add length based luckins Items to takeoff', () => {
  const estimateName = generateUniqueName('length based item e2e');
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const summaryPage = new SummaryPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([lengthBasedItemData.lengthBasedSearch1.system]);
    done();
  });
  it('Test01 Verify ability to add length based item to takeoff', async () => {
    await addItemsToPicklist([lengthBasedItemData.lengthBasedSearch1.picklistitem], [lengthBasedItemData.lengthBasedSearch1.searchKey], [lengthBasedItemData.lengthBasedSearch1.size], [lengthBasedItemData.lengthBasedSearch1.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, lengthBasedItemData.lengthBasedSearch1);
  });
  it('Test02 Verify price displayed for length based item in takeoff and summary', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(lengthBasedItemData.lengthBasedSearch1.footerMaterial,lengthBasedItemData.lengthBasedSearch1.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(lengthBasedItemData.lengthBasedSearch1.footerMaterial,lengthBasedItemData.lengthBasedSearch1.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test03 Verify ability to add another length based items to takeoff', async () => {
    await addItemsToPicklist([lengthBasedItemData.lengthBasedSearch2.picklistitem], [lengthBasedItemData.lengthBasedSearch2.searchKey], [lengthBasedItemData.lengthBasedSearch2.size], [lengthBasedItemData.lengthBasedSearch2.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, lengthBasedItemData.lengthBasedSearch2);
  });
  it('Test04 Verify price displayed in takeoff and summary after adding another length based item to takeoff', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(lengthBasedItemData.lengthBasedSearch2.footerMaterial,lengthBasedItemData.lengthBasedSearch2.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(lengthBasedItemData.lengthBasedSearch2.footerMaterial,lengthBasedItemData.lengthBasedSearch2.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test05 Verify ability to add same length based luckins items again to takeoff', async () => {
    await addLuckinsItemToTakeoff([lengthBasedItemData.lengthBasedSearch3.picklistitem], [lengthBasedItemData.lengthBasedSearch3.itemName], [lengthBasedItemData.lengthBasedSearch3.size], [lengthBasedItemData.lengthBasedSearch3.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, lengthBasedItemData.lengthBasedSearch3);
  });
  it('Test06 Verify price displayed in takeoff and summary after adding existing length basef item to takeoff', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(lengthBasedItemData.lengthBasedSearch3.footerMaterial,lengthBasedItemData.lengthBasedSearch3.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(lengthBasedItemData.lengthBasedSearch3.footerMaterial,lengthBasedItemData.lengthBasedSearch3.footerLabour+" hrs");
    await secondaryNavigationPage.clickTakeoffLink();
  });
  it('Test07 Verify ability to add different length based luckins items to different picklist item', async () => {
    await addItemsToPicklist([lengthBasedItemData.lengthBasedSearch4.picklistitem], [lengthBasedItemData.lengthBasedSearch4.searchKey], [lengthBasedItemData.lengthBasedSearch4.size], [lengthBasedItemData.lengthBasedSearch4.quantity]);
    await tickSheetPage.verifyAddedItemToTakeoffInGrid(0, lengthBasedItemData.lengthBasedSearch4);
  });
  it('Test08 Verify price displayed in takeoff and summary after adding different length based to takeoff ', async () => {
    await takeoffPage.validateTotalPriceLabourInTakeoff(lengthBasedItemData.lengthBasedSearch4.footerMaterial,lengthBasedItemData.lengthBasedSearch4.footerLabour);
    await tickSheetPage.clickNextSummaryButton();
    await summaryPage.validateTotalPriceLabourInSummary(lengthBasedItemData.lengthBasedSearch4.footerMaterial,lengthBasedItemData.lengthBasedSearch4.footerLabour+" hrs");
  });
  it('Test09 Verify grid in summary screen',async()=>{
    await summaryPage.validateSummaryGrid(0,lengthBasedItemData.lengthBasedSearch4);
    await summaryPage.validateSummaryGrid(1,lengthBasedItemData.lengthBasedSearch2);
    await summaryPage.validateSummaryGrid(2,lengthBasedItemData.lengthBasedSearch1);
  });
  afterAll(async (done) => {
    //await deleteEstimate(estimateName);
    done();
  });

});