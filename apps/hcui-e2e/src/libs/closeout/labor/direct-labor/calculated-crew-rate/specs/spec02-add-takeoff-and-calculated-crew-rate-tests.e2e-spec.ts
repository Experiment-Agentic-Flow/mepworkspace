import { browser } from "protractor";
import { generateUniqueName } from "../../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../../pages/closeout.page";
import { login } from "../../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToTicksheetPage } from "../../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage, RateTables } from "../../pages/closeout-direct-labor.page";
import { CloseoutLaborPage } from "../../../pages/closeout-labor.page";
import { CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns, CalculatedCrewRateUKGridColumns } from "../pages/closeout-direct-labor-calculated-crew-rate.page";
import { commonTakeoffTestData } from "../../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { calculatedCrewRateData } from "../test-data/calculated-crew-rate-grid-data";
import { PricedItemsPage } from "../../../../../summary/pricedItems/pages/priced-items.page";

describe('Spec02 - add takeoff and calculated crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddTakeoffAndCalculatedCrewRateTests');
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
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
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

  switch (browser.params.login.region) {
    case 'US':
      it('Test01 ensure that total labor cost and project total are correct when a new takeoff item is added', async () => {
        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '2', 55);
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '865.43');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '3,091.98');
      })

      it('Test02 ensure that total labor cost and project total are correct when foreman is edited', async () => {
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          ['2', '301.99', '1.555', '11.00']);
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '2,148.96');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '4,375.51');
      })
      break;

      case 'UK':
      it('Test01 ensure that total labor cost and project total are correct when a new takeoff item is added', async () => {
        await navigateToTicksheetPage();
        await addItemsToPicklist([commonTakeoffTestData.searchData1.picklistitem], [commonTakeoffTestData.searchData1.searchKey], [commonTakeoffTestData.searchData1.size], [commonTakeoffTestData.searchData1.quantity]);
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '28.50');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '251.78');
      })

      it('Test02 ensure that total labor cost and project total are correct when foreman is edited', async () => {
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost],
          ['2', '301.99']);

        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '71.46');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '294.74');
      })
      break;
  }
})