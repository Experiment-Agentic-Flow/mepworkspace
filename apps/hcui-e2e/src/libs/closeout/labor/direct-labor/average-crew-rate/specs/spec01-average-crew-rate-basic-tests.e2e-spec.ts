import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../../../../common/utils/name-helper.util";
import { login } from "../../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToSystemsPage } from "../../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage } from "../../pages/closeout-direct-labor.page";
import { CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUSGridColumns, AverageCrewRateUKGridColumns } from "../pages/closeout-direct-labor-average-crew-rate.page";
import { commonTakeoffTestData } from "../../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { averageCrewRateData } from "../test-data/average-crew-rate-grid-data";
import { SecondaryNavigationPage } from "../../../../../common/pages/secondary-navigation.page";


describe('Spec01 - Average crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('averageCrewRateBasicTests');
  const systemsPage = new SystemsPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await secondaryNavigationPage.clickTakeoffLink();
        /*await navigateToSystemsPage();
        await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);*/
        await addItemsToPicklist([commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Chilled Water (Return)');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
        break;
    }
    await secondaryNavigationPage.navigateToAverageCrewRatePage();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  switch (browser.params.login.region) {
    case 'US':
      it('Test01 ensure that default value of total hours is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(averageCrewRateData.USData.TotalHours);
      })

      it('Test02 ensure that total is correct when cost is entered', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewValueInGridCell(1, AverageCrewRateUSGridColumns.Cost, averageCrewRateData.USData1.Cost, protractor.Key.ENTER);
        expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Total)).toEqual(browser.params.login.currency + averageCrewRateData.USData1.TotalAfterCost);
      })

      it('Test03 ensure that total is correct when burden is entered', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewValueInGridCell(1, AverageCrewRateUSGridColumns.Burden, averageCrewRateData.USData1.Burden, protractor.Key.ENTER);
        expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Total)).toEqual(browser.params.login.currency + averageCrewRateData.USData1.TotalAfterBurden);
      })

      it('Test04 ensure that total is correct when fringe is entered', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewValueInGridCell(1, AverageCrewRateUSGridColumns.Fringe, averageCrewRateData.USData1.Fringe, protractor.Key.ENTER);
        expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Total)).toEqual(browser.params.login.currency + averageCrewRateData.USData1.Total);
      })

      it('Test05 ensure that total labor cost is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + averageCrewRateData.USData.TotalLaborCost);
      })

      it('Test06 ensure that project total is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + averageCrewRateData.USData.ProjectTotal);
      })

      break;

    case 'UK':
      it('Test01 ensure that default value of total hours is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(averageCrewRateData.UKData.TotalHours);
      })

      it('Test02 ensure that average rate per man hour is correct', async () => {
        await closeoutDirectLaborAverageCrewRatePage.grid.enterNewValueInGridCell(1, AverageCrewRateUKGridColumns.Cost,averageCrewRateData.UKData1.Cost,protractor.Key.ENTER);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + averageCrewRateData.UKData.AverageRatePerManHour);
      })

      it('Test03 ensure that total labor cost is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + averageCrewRateData.UKData.TotalLaborCost);
      })

      it('Test04 ensure that project total is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + averageCrewRateData.UKData.ProjectTotal);
      })
    break;
  }
})