import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage } from "../../../common/utils/navigation-helper.util";
import { CloseoutLaborPage } from "../pages/closeout-labor.page";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../search/utils/search-helper.util";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { commonTakeoffTestData } from "../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { directLaborData } from "../test-data/direct-labor-data";
import { CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUSGridColumns, AverageCrewRateUKGridColumns } from "../direct-labor/average-crew-rate/pages/closeout-direct-labor-average-crew-rate.page";
import { CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns, CalculatedCrewRateUKGridColumns } from "../direct-labor/calculated-crew-rate/pages/closeout-direct-labor-calculated-crew-rate.page";
import { CloseoutDirectLaborPage, RateTables } from "../direct-labor/pages/closeout-direct-labor.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec01 - add takeoff and direct labor tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddTakeoffAndDirectLaborTests');
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutLaborPage = new CloseoutLaborPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
  const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Sanitary Vent');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('ABS, DWV, SCH 40, Solvent Cement-Sanitary Vent', 'Schedule 40 ABS DWV Foam Core', '2', 10);
        await browser.sleep(1000);
        break;
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await secondaryNavigationPage.clickTakeoffLink();
        /*await navigateToSystemsPage();
        await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData2.system]);*/
        await addItemsToPicklist([commonTakeoffTestData.searchData2.searchKey], [commonTakeoffTestData.searchData2.size], [commonTakeoffTestData.searchData2.quantity]);
        browser.sleep(1000);
        break;
    }
    await navigateToCloseoutPage();
    await closeoutPage.clickLaborTab();
    done();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

  switch (browser.params.login.region) {
    case 'US':
      it('Test01 ensure that default value of total hours is correct on the footer of the page', async () => {
        expect(await closeoutLaborPage.getFooterTotalHours()).toEqual(directLaborData.USDataDefaultDirectLabor.TotalHours);
      });

      it('Test02 ensure that default value of total labor cost is correct on the footer of the page', async () => {
        expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.TotalCost);
      });

      it('Test03 ensure that default value of total hours is correct on direct labor section', async () => {
        expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual(directLaborData.USDataDefaultDirectLabor.TotalHours);
      });

      it('Test04 ensure that default value of total cost is correct on direct labor section', async () => {
        expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.TotalCost);
      });

      it('Test05 ensure that the values on direct labor section are correct when average and calc crew rate are added', async () => {
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
          [directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await browser.sleep(1000);
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
        await browser.sleep(1000);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
          [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
          [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await browser.sleep(1000);
        await closeoutPage.clickLaborTab();
        expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual(directLaborData.USDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.TotalCost);
        expect(await closeoutLaborPage.getFooterTotalHours()).toEqual(directLaborData.USDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.TotalCost);
      });

      break;

    case 'UK':
      it('Test01 ensure that default value of total hours is correct on the footer of the page', async () => {
        expect(await closeoutLaborPage.getFooterTotalHours()).toEqual(directLaborData.UKDataDefaultDirectLabor.TotalHours);
      });

      it('Test02 ensure that default value of total labor cost is correct on the footer of the page', async () => {
        expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.TotalCost);
      });

      it('Test03 ensure that default value of total hours is correct on direct labor section', async () => {
        expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual(directLaborData.UKDataDefaultDirectLabor.TotalHours);
      });

      it('Test04 ensure that  default value of total cost is correct on direct labor section', async () => {
        expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.TotalCost);
      });

      it('Test05 ensure that the values on direct labor section are correct when average and calc crew rate are added', async () => {
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [AverageCrewRateUKGridColumns.Cost],
          [directLaborData.UKData1.Cost]);
        await browser.sleep(1000);
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
        await browser.sleep(1000);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
          [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
          [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
          [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
          [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
          [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
        await browser.sleep(1000);
        await closeoutPage.clickLaborTab();
        expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual(directLaborData.UKDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.TotalCost);
        expect(await closeoutLaborPage.getFooterTotalHours()).toEqual(directLaborData.UKDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.TotalCost);
      });

      break;
  }
});