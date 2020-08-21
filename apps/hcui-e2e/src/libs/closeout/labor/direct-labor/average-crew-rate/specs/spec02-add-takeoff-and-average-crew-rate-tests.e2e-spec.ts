import { browser } from "protractor";
import { generateUniqueName } from "../../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../../pages/closeout.page";
import { login } from "../../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToTicksheetPage } from "../../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage, RateTables } from "../../pages/closeout-direct-labor.page";
import { CloseoutLaborPage } from "../../../pages/closeout-labor.page";
import { CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUSGridColumns, AverageCrewRateUKGridColumns } from "../pages/closeout-direct-labor-average-crew-rate.page";
import { commonTakeoffTestData } from "../../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { averageCrewRateData } from "../test-data/average-crew-rate-grid-data";
import { PricedItemsPage } from "../../../../../summary/pricedItems/pages/priced-items.page";

describe('Spec02 - add takeoff and average crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddTakeoffAndAverageCrewRateTests');
  const systemsPage = new SystemsPage();
  const pricedItemsPage = new PricedItemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutLaborPage = new CloseoutLaborPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToSystemsPage();
        await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
        await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUKGridColumns.Cost],
          [averageCrewRateData.UKData1.Cost]);
        await browser.sleep(1000);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Chilled Water (Return)');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
          [averageCrewRateData.USData1.Cost, averageCrewRateData.USData1.Burden, averageCrewRateData.USData1.Fringe]);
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
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '201.99');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '2,428.54');
      })

      it('Test02 ensure that total labor cost and project total are correct when foreman is edited', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
          ['301.99', '1.555', '11.00']);
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '4,074.37');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '6,300.92');
      })
      break;

    case 'UK':
      it('Test01 ensure that total labor cost and project total are correct when a new takeoff item is added', async () => {
        await navigateToTicksheetPage();
        await addItemsToPicklist([commonTakeoffTestData.searchData1.picklistitem], [commonTakeoffTestData.searchData1.searchKey], [commonTakeoffTestData.searchData1.size], [commonTakeoffTestData.searchData1.quantity]);
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(500);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '4.50');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '227.78');
      })

      it('Test02 ensure that total labor cost and project total are correct when foreman is edited', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUSGridColumns.Cost],
          ['301.99']);
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '135.90');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '359.18');
      })
      break;
  }
})