import { browser } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../pages/closeout.page";
import { login } from "../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage } from "../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage, RateTables } from "../pages/closeout-direct-labor.page";
import { CloseoutLaborPage } from "../../pages/closeout-labor.page";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { commonTakeoffTestData } from "../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { directLaborData } from "../test-data/direct-labor-data";
import { CloseoutDirectLaborAverageCrewRatePage, USGridColumns } from "../average-crew-rate/pages/closeout-direct-labor-average-crew-rate.page";
import { CloseoutDirectLaborCalculatedCrewRatePage, UKGridColumns } from "../calculated-crew-rate/pages/closeout-direct-labor-calculated-crew-rate.page";

describe('Spec02 - add takeoff direct labor average calculated crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddTakeoffDirectLaborAndAverageCalculatedCrewRateTests');
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutLaborPage = new CloseoutLaborPage();
  const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
  const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Sanitary Vent');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('ABS, DWV, SCH 40, Solvent Cement-Sanitary Vent', 'Schedule 40 ABS DWV Foam Core', '2', 10);
        break;
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToSystemsPage();
        await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData2.system]);
        await addItemsToPicklist([commonTakeoffTestData.searchData2.picklistitem], [commonTakeoffTestData.searchData2.searchKey], [commonTakeoffTestData.searchData2.size], [commonTakeoffTestData.searchData2.quantity]);
        break;
    }
    done();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

  switch (browser.params.login.region) {
    case 'US':
      it('Test01 ensure that default values in average crew rate are correct when a new takeoff item is added', async () => {
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.TotalCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.USDataDefaultDirectLabor.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.ProjectTotal);
      });

      it('Test02 ensure that the values on the footer of the average crew rate page are correct', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [USGridColumns.Cost, USGridColumns.Burden, USGridColumns.Fringe],
          [directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.TotalLaborCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.USDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.ProjectTotal);
      });

      it('Test03 ensure that the values are correct in direct labor container', async () => {
        await closeoutPage.clickLaborTab();
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLabor()).toEqual(directLaborData.USDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getTotalCostDirectLabor()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.TotalCost);
      });

      it('Test04 ensure that default values in calculated crew rate are correct when a new takeoff item is added', async () => {
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.TotalCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.USDataDefaultDirectLabor.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.ProjectTotal);
      });

      it('Test05 ensure that the values on the footer of the calculated crew rate page are correct', async () => {
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [USGridColumns.Quantity, USGridColumns.Cost, USGridColumns.Burden, USGridColumns.Fringe],
          [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
          [USGridColumns.Quantity, USGridColumns.Cost, USGridColumns.Burden, USGridColumns.Fringe],
          [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
          [USGridColumns.Quantity, USGridColumns.Cost, USGridColumns.Burden, USGridColumns.Fringe],
          [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.TotalCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.USDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.ProjectTotal);
      });

      it('Test06 ensure that the values are correct in direct labor container', async () => {
        await closeoutPage.clickLaborTab();
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLabor()).toEqual(directLaborData.USDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getTotalCostDirectLabor()).toEqual(browser.params.login.currency + directLaborData.USDataAvgAndCalcCrewRate.TotalCost);
      });

      break;

    case 'UK':
      it('Test01 ensure that default values in average crew rate are correct when a new takeoff item is added', async () => {
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        await closeoutLaborPage.startOrReviewDirectLabor();
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.TotalCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.UKDataDefaultDirectLabor.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.ProjectTotal);
      });

      it('Test02 ensure that the values on the footer of the average crew rate page are correct', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [UKGridColumns.Cost],
          [directLaborData.UKData1.Cost]);
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.TotalCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.UKDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.ProjectTotal);
      });

      it('Test03 ensure that the values are correct in direct labor container', async () => {
        await closeoutPage.clickLaborTab();
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLabor()).toEqual(directLaborData.UKDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getTotalCostDirectLabor()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.TotalCost);
      });

      it('Test04 ensure that default values in calculated crew rate are correct when a new takeoff item is added', async () => {
        await closeoutLaborPage.startOrReviewDirectLabor();
        await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.TotalCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.UKDataDefaultDirectLabor.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.ProjectTotal);
      });

      it('Test05 ensure that the values on the footer of the calculated crew rate page are correct', async () => {
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
          [UKGridColumns.Quantity, UKGridColumns.Cost],
          [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
          [UKGridColumns.Quantity, UKGridColumns.Cost],
          [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
          [UKGridColumns.Quantity, UKGridColumns.Cost],
          [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.AverageRatePerManHour);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.TotalCost);
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(directLaborData.UKDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.ProjectTotal);
      });

      it('Test06 ensure that the values are correct in direct labor container', async () => {
        await closeoutPage.clickLaborTab();
        await browser.sleep(2000);
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLabor()).toEqual(directLaborData.UKDataAvgAndCalcCrewRate.TotalHours);
        expect(await closeoutDirectLaborPage.getTotalCostDirectLabor()).toEqual(browser.params.login.currency + directLaborData.UKDataAvgAndCalcCrewRate.TotalCost);
      });

      break;
  }
});