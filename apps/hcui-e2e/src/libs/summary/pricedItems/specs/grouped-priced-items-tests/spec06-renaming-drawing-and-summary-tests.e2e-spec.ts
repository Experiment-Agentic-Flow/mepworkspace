import { login } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils } from "../../utils/seed-data.util";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";
import { browser } from "protractor";
import { DrawingsPage } from "../../../../drawings/pages/drawings.page";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";

describe('Spec06 - Ungrouped Priced Items - Renaming drawing and grouping by drawing Tests', () => {
  const estimateName = generateUniqueName('GroupedPricedItemsRenamingDrawingAndGroupingTests');
  const pricedItemsPage = new PricedItemsPage();
  const takeoffPage = new TakeoffPage();
  const seeder = new SeedDataUtils();
  const fileName1 = 'E1.1 - Trimble WCO.pdf';
  const fileName2 = 'E2.1 - Trimble WCO.pdf';
  const groupingDropDownList = new GroupingDropDownList();
  const drawingsPage = new DrawingsPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const dataArray = [
    {
      id: '0',
      fittingEntryId: '061',
      systemName: 'Chilled Water (Return)',
      materialName: 'Carbon Steel',
      manufacturerName: 'WeldBend',
      itemType: 'Elbow',
      itemName: 'CS 90 3D-LR Elbow STD',
      sizeId: '1',
      quantity: 34.00,
      unitPrice: 2999.99,
      discountMultiplier: 1,
      unitLabor: 1.027,
      drawingName: 'E1.1 - Trimble WCO',
      catalog: 'e2e'
    },
    {
      id: '1',
      fittingEntryId: '061',
      systemName: 'Heating Hot Water (Return)',
      materialName: 'Carbon Steel',
      manufacturerName: 'WeldBend',
      itemType: 'Elbow',
      itemName: 'CS 90 3D-LR Elbow STD',
      sizeId: '1',
      quantity: 129.00,
      unitPrice: 2999.99,
      unitLabor: 1.027,
      discountMultiplier: 1,
      drawingName: 'E1.1 - Trimble WCO',
      catalog: 'e2e'
    },
    {
      id: '2',
      fittingEntryId: "062",
      systemName: 'Chilled Water (Return)',
      materialName: 'Ductile Iron',
      manufacturerName: 'Victaulic',
      itemType: 'Tee',
      itemName: 'VIC 20 Tee',
      sizeId: '2',
      quantity: 45.00,
      unitPrice: 0.00,
      discountMultiplier: null,
      netPrice: 0.00,
      drawingName: 'E2.1 - Trimble WCO',
      unitLabor: 0.333,
      catalog: 'e2e'
    },
    {
      id: '3',
      fittingEntryId: "063",
      systemName: 'Heating Hot Water (Return)',
      materialName: 'Brass',
      manufacturerName: 'Uponor',
      itemType: 'Pipe',
      itemName: 'B43 SMLS STD Red Brass Pipe Thrd',
      sizeId: '1',
      quantity: 789.00,
      unitPrice: 56.66,
      unitLabor: 0.250,
      discountMultiplier: 1.000,
      netPrice: 56.66,
      drawingName: 'E2.1 - Trimble WCO',
      catalog: 'e2e'
    },
    {
      id: '4',
      fittingEntryId: "063",
      systemName: 'Heating Hot Water (Return)',
      materialName: 'Brass',
      manufacturerName: 'Uponor',
      itemType: 'Pipe',
      itemName: 'B43 SMLS STD Red Brass Pipe Thrd',
      sizeId: '1/2',
      quantity: 789.00,
      unitPrice: 56.66,
      unitLabor: 0.250,
      discountMultiplier: 1.000,
      netPrice: 56.66,
      drawingName: 'E2.1 - Trimble WCO',
      catalog: 'e2e'
    },
    {
      id: '5',
      fittingEntryId: '061',
      systemName: 'Chilled Water (Return)',
      materialName: 'Carbon Steel',
      manufacturerName: 'WeldBend',
      itemType: 'Elbow',
      itemName: 'CS 90 3D-LR Elbow STD',
      sizeId: '1',
      quantity: 34.00,
      unitPrice: 2999.99,
      discountMultiplier: 1,
      unitLabor: 1.027,
      drawingName: 'E1.1 - Trimble WCO',
      catalog: 'e2e'
    },
  ]

  beforeAll(async (done) => {
    await login();
    await seeder.setEstimateUpAndUploadTakeoff(estimateName, [fileName1, fileName2], [dataArray.slice(0, 2), dataArray.slice(2, 4)])
    await browser.refresh();
    await takeoffPage.navigateToDrawingsPage();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that correct group header is displayed after drawing is renamed', async () => {
    await drawingsPage.renameDrawing(0, 'TEST1');
    await drawingsPage.renameDrawing(1, 'TEST2');
    await secondaryNavigationPage.clickSummaryLink();
    await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 0);
    await expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.Drawing)).toEqual(['TEST1', 'TEST2']);
  })

  it('Test02 ensure that correct rows are displayed under TEST1 group header', async () => {
    await pricedItemsPage.expandGroups('TEST1');
    await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(1);
    await pricedItemsPage.collapseGroup('TEST1');
  })

  it('Test03 ensure that correct rows are displayed under TEST2 group header', async () => {
    await pricedItemsPage.expandGroups('TEST2');
    const noOfDisplayedRows = await pricedItemsPage.getNumberOfAllDataRows();
    await expect(noOfDisplayedRows).toEqual(2);
  })
});