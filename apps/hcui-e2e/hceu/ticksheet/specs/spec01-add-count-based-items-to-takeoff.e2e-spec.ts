import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist, addLuckinsItemToTakeoff } from "../../../src/libs/search/utils/search-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { luckinsItemData } from "../../../test-data/luckins-item-data/luckins-item-data";
import { TakeoffPage } from "../../../src/libs/takeoff/pages/takeoff.page";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";

describe('Add Items to takeoff', () => {
  const estimateName = generateUniqueName('ticksheet e2e');
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();
  const takeoffPage = new TakeoffPage();
  const summaryPage = new SummaryPage();
  const secondaryNavigatinPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff();
    done();
  });
  it('Verify ability to add count based item to takeoff', async () => {
    await addItemsToPicklist([luckinsItemData.countBasedSearch1.picklistitem], [luckinsItemData.countBasedSearch1.searchKey], [luckinsItemData.countBasedSearch1.size], [luckinsItemData.countBasedSearch1.quantity]);
    await tickSheetPage.verifyAddedCustomItem(0, luckinsItemData.countBasedSearch1);
  });
  it('Verify price displayed for count based item in takeoff and summary', async () => {
    expect(await takeoffPage.getTakeoffMaterial()).toContain('£46.91');
    expect(await takeoffPage.getTakeoffLabourHrs()).toContain('0.000');
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getSummaryMaterial()).toContain('£46.91');
    expect(await summaryPage.getSummaryLabourHrs()).toContain('0.000');
    await secondaryNavigatinPage.clickTakeoffLink();
  });
  it('Verify ability to add another count based items to takeoff', async () => {
    await addItemsToPicklist([luckinsItemData.countBasedSearch2.picklistitem], [luckinsItemData.countBasedSearch2.searchKey], [luckinsItemData.countBasedSearch2.size], [luckinsItemData.countBasedSearch2.quantity]);
    await tickSheetPage.verifyAddedCustomItem(0, luckinsItemData.countBasedSearch2);
  });
  it('Verify price displayed in takeoff and summary after adding another item to takeoff', async () => {
    expect(await takeoffPage.getTakeoffMaterial()).toContain('£467.11');
    expect(await takeoffPage.getTakeoffLabourHrs()).toContain('0.000');
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getSummaryMaterial()).toContain('£467.11');
    expect(await summaryPage.getSummaryLabourHrs()).toContain('0.000');
    await secondaryNavigatinPage.clickTakeoffLink();
  });
  it('Verify ability to add same count based luckins items again to takeoff', async () => {
    await addLuckinsItemToTakeoff([luckinsItemData.countBasedSearch3.picklistitem], [luckinsItemData.countBasedSearch3.itemName], [luckinsItemData.countBasedSearch3.size], [luckinsItemData.countBasedSearch3.quantity]);
    await tickSheetPage.verifyAddedCustomItem(0, luckinsItemData.countBasedSearch3);
  });
  it('Verify price displayed in takeoff and summary after adding existing item to takeoff', async () => {
    expect(await takeoffPage.getTakeoffMaterial()).toContain('£701.66');
    expect(await takeoffPage.getTakeoffLabourHrs()).toContain('0.000');
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getSummaryMaterial()).toContain('£701.66');
    expect(await summaryPage.getSummaryLabourHrs()).toContain('0.000');
    await secondaryNavigatinPage.clickTakeoffLink();
  });
  it('Verify ability to add different count based luckins items to to different picklist item', async () => {
    await addItemsToPicklist([luckinsItemData.countBasedSearch4.picklistitem], [luckinsItemData.countBasedSearch4.itemName], [luckinsItemData.countBasedSearch4.size], [luckinsItemData.countBasedSearch4.quantity]);
    await tickSheetPage.verifyAddedCustomItem(0, luckinsItemData.countBasedSearch4);
  });
  it('Verify price displayed in takeoff and summary after adding different count based to takeoff ', async () => {
    expect(await takeoffPage.getTakeoffMaterial()).toContain('£724.96');
    expect(await takeoffPage.getTakeoffLabourHrs()).toContain('0.600');
    await tickSheetPage.clickNextSummaryButton();
    expect(await summaryPage.getSummaryMaterial()).toContain('£724.96');
    expect(await summaryPage.getSummaryLabourHrs()).toContain('0.600');
  });
  it('Verify grid in summary screen',async()=>{
    await summaryPage.validateSummaryGrid(0,luckinsItemData.countBasedSearch1);
    await summaryPage.validateSummaryGrid(1,luckinsItemData.countBasedSearch2);
    await summaryPage.validateSummaryGrid(2,luckinsItemData.countBasedSearch4);
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

});