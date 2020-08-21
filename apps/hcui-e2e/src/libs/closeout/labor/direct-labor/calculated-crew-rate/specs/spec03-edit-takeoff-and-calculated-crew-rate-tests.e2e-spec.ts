import { browser } from "protractor";
import { generateUniqueName } from "../../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../../pages/closeout.page";
import { login } from "../../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToSummaryPage } from "../../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage, RateTables } from "../../pages/closeout-direct-labor.page";
import { CloseoutLaborPage } from "../../../pages/closeout-labor.page";
import { CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns, CalculatedCrewRateUKGridColumns } from "../pages/closeout-direct-labor-calculated-crew-rate.page";
import { commonTakeoffTestData } from "../../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { calculatedCrewRateData } from "../test-data/calculated-crew-rate-grid-data";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../../../summary/pricedItems/pages/priced-items.page";

describe('Spec03 - edit takeoff and calculated crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditTakeoffAndCalculatedCrewRateTests');
  const systemsPage = new SystemsPage();
  const pricedItemsPage = new PricedItemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutLaborPage = new CloseoutLaborPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToSystemsPage();
        await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
        await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
          [calculatedCrewRateData.UKData1.Quantity, calculatedCrewRateData.UKData1.Cost]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
          [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
          [calculatedCrewRateData.UKData2.Quantity, calculatedCrewRateData.UKData2.Cost]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
          [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
          [calculatedCrewRateData.UKData3.Quantity, calculatedCrewRateData.UKData3.Cost]);
        await browser.sleep(1000);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Chilled Water (Return)');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 45);
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
        await browser.sleep(500);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          [calculatedCrewRateData.USData1.Quantity, calculatedCrewRateData.USData1.Cost, calculatedCrewRateData.USData1.Burden, calculatedCrewRateData.USData1.Fringe]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          [calculatedCrewRateData.USData2.Quantity, calculatedCrewRateData.USData2.Cost, calculatedCrewRateData.USData2.Burden, calculatedCrewRateData.USData2.Fringe]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          [calculatedCrewRateData.USData3.Quantity, calculatedCrewRateData.USData3.Cost, calculatedCrewRateData.USData3.Burden, calculatedCrewRateData.USData3.Fringe]);
        await browser.sleep(1000);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that total labor cost and project total are correct when labor value for a takeoff item is edited in summary ', async () => {
    await navigateToSummaryPage();
    await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, 2.500);
    await browser.sleep(1000);
    await navigateToCloseoutPage();
    await closeoutPage.clickLaborTab();
    await closeoutLaborPage.startOrReviewDirectLabor();
    await browser.sleep(500);
    switch (browser.params.login.region) {
      case 'US':
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '7,591.50');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '7,874.55');
        break;
      case 'UK':
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '158.33');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '169.98');
        break;
    }
  })

  it('Test02 ensure that total labor cost and project total are correct when foreman is edited', async () => {
    switch (browser.params.login.region) {
      case 'US':
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          ['2', '301.99', '1.555', '11.00']);
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '18,850.50');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '19,133.55');
        break;
      case 'UK':
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
          ['2', '301.99']);
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '397.00');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '408.65');
        break;
    }
  })
})