import { loginIfUserIsNotAlreadyLoggedIn } from "../../../../authenticate/utils/login-helper.util";
import { PricedItemsPage, PricedItemsGridColumns } from "../../pages/priced-items.page";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { SeedDataUtils, Estimate } from "../../utils/seed-data.util";
import { EstimatesPage } from "../../../../estimates/pages/estimates.page";
import { TakeoffPage } from "../../../../takeoff/pages/takeoff.page";
import { deleteAllEstimates, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { formatNumber } from "@angular/common";
import { browser, ExpectedConditions } from "protractor";
import { deleteLocalStorageGridUserStateKey } from "../../utils/local-storage-helper.util";
import { DrawingsPage } from "../../../../drawings/pages/drawings.page";
import { SecondaryNavigationPage } from "../../../../common/pages/secondary-navigation.page";
import { GroupingDropDownList } from "../../pages/grouping-drop-down-list.page";

describe('Ungrouped Priced Items - Priced items with no drawings tests', () => {
  const estimateName = generateUniqueName('PricedItemsWithNoDrawingsTests');
  const pricedItemsPage = new PricedItemsPage();
  const takeoffPage = new TakeoffPage();
  const seeder = new SeedDataUtils();
  const drawingsPage = new DrawingsPage();
  const fileName = 'E1.1 - Trimble WCO';
  const estimatesPage = new EstimatesPage();
  const groupingDropDownList = new GroupingDropDownList();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const localisation = 'en-US';
  let estimate: Estimate;
  const dataArray = [
    {
      id: '0',
      fittingEntryId: "5",
      systemName: 'Chilled Water (Return)',
      materialName: 'Copper',
      manufacturerName: 'Cambridge-Lee',
      drawingName: 'No drawing',
      itemType: 'Pipe',
      itemName: 'Type L Hard Copper Tube PE',
      sizeId: '1',
      quantity: 189,
      unitPrice: 6.54,
      unitLabor: 0.0455,
      discountMultiplier: 1.000,
      netPrice: 6.54
    },
    {
      id: '1',
      fittingEntryId: "5",
      systemName: 'Chilled Water (Return)',
      materialName: 'Copper',
      drawingName: 'No drawing',
      manufacturerName: 'Cambridge-Lee',
      itemType: 'Pipe',
      itemName: 'Type L Hard Copper Tube PE',
      sizeId: '1',
      quantity: 193,
      unitPrice: 6.54,
      unitLabor: 0.0455,
      discountMultiplier: 1.000,
      netPrice: 6.54
    },
    {
      id: '2',
      fittingEntryId: "1",
      systemName: 'Chilled Water (Return)',
      materialName: 'Carbon Steel',
      manufacturerName: 'WeldBend',
      drawingName: 'No drawing',
      itemType: 'Elbow',
      itemName: 'CS 90 3D-LR Elbow STD',
      sizeId: '1',
      quantity: 34,
      unitPrice: 2999.99,
      discountMultiplier: 1.000,
      unitLabor: 1.027,
      netPrice: 2999.99
    },
  ]

  beforeAll(async (done) => {
    await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
    await seeder.login(browser.params.seedLogin.username, browser.params.seedLogin.password);
    await seeder.chooseCustomer(browser.params.seedLogin.customerId);

    estimate = await seeder.createEstimate(estimateName, '0000001');
    await seeder.uploadTakeoffForExistingEstimateWithoutDrawing(estimate, dataArray);

    await loginIfUserIsNotAlreadyLoggedIn();
    await browser.refresh();
    await browser.executeScript(deleteLocalStorageGridUserStateKey);
    await estimatesPage.clickOnEstimate(estimateName);
    await takeoffPage.clickMenuButton();
    await takeoffPage.clickSummaryLink();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 - ensure that correct number of rows are displayed when items are uploaded without drawing', async () => {
    await expect(pricedItemsPage.getNumberOfAllDataRows()).toEqual(2);
  })

  it('Test02 - ensure that items with no drawings are grouped correctly', async () => {
    await groupingDropDownList.groupByColumn(PricedItemsGridColumns.Drawing, 0);
    await expect(pricedItemsPage.getAllGroupHeadersGroupedByColumn(PricedItemsGridColumns.Drawing)).toEqual(['No Drawing']);
  })
})