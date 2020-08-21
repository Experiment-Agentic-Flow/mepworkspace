import { browser } from "protractor";
import { generateUniqueName } from "../../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../../pages/closeout.page";
import { login } from "../../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToSummaryPage } from "../../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage, RateTables } from "../../pages/closeout-direct-labor.page";
import { CloseoutLaborPage } from "../../../pages/closeout-labor.page";
import { CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUSGridColumns, AverageCrewRateUKGridColumns } from "../pages/closeout-direct-labor-average-crew-rate.page";
import { commonTakeoffTestData } from "../../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { averageCrewRateData } from "../test-data/average-crew-rate-grid-data";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../../../summary/pricedItems/pages/priced-items.page";

describe('Spec03 - edit takeoff and average crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditTakeoffAndAverageCrewRateTests');
  const systemsPage = new SystemsPage();
  const pricedItemsPage = new PricedItemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutLaborPage = new CloseoutLaborPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutDirectLaboraverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();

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
        await closeoutDirectLaboraverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUKGridColumns.Cost],
          [averageCrewRateData.UKData1.Cost]);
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
        await closeoutDirectLaboraverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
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

  it('Test01 ensure that total labor cost and project total are correct when labor value for a takeoff item is edited in summary ', async () => {
    await navigateToSummaryPage();
    await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, 2.500);
    await browser.sleep(1000);
    await navigateToCloseoutPage();
    await closeoutPage.clickLaborTab();
    await closeoutLaborPage.startOrReviewDirectLabor();
    await browser.sleep(1000);
    switch (browser.params.login.region) {
      case 'US':
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '1,771.88');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '2,054.93');
        break;
      case 'UK':
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '25.00');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '36.65');
        break;
    }
  })

  it('Test02 ensure that total labor cost and project total are correct when foreman is edited', async () => {
    switch (browser.params.login.region) {
      case 'US':
        await closeoutDirectLaboraverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
          ['301.99', '1.555', '11.00']);
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '35,740.13');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '36,023.18');
        break;
      case 'UK':
        await closeoutDirectLaboraverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUKGridColumns.Cost],
          ['301.99']);
        await browser.sleep(1000);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '754.98');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '766.63');
        break;
    }
  })
})