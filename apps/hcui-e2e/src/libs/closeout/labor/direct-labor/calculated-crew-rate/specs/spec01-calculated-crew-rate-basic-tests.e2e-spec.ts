import { browser } from "protractor";
import { generateUniqueName } from "../../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../../pages/closeout.page";
import { login } from "../../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage } from "../../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage, RateTables } from "../../pages/closeout-direct-labor.page";
import { CloseoutLaborPage } from "../../../pages/closeout-labor.page";
import { CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns, CalculatedCrewRateUKGridColumns } from "../pages/closeout-direct-labor-calculated-crew-rate.page";
import { commonTakeoffTestData } from "../../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { calculatedCrewRateData } from "../test-data/calculated-crew-rate-grid-data";
import { protractor } from "protractor/built/ptor";
import { SecondaryNavigationPage } from "../../../../../common/pages/secondary-navigation.page";
import { addCalculatedCrewRate } from "../utils/add-calculated-crew-rate-helper.util";

describe('Spec01 - calculated crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('CalculatedCrewRateBasicTests');
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutLaborPage = new CloseoutLaborPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToSystemsPage();
        await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
        await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Chilled Water (Return)');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
        break;
    }
    await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
    await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  switch (browser.params.login.region) {
    case 'US':
      it('Test01 ensure that default value of total hours is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(calculatedCrewRateData.USData.TotalHours);
      })

      it('Test02 ensure that total is correct when cost is entered for foreman', async () => {
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewValueInGridCell(1, CalculatedCrewRateUSGridColumns.Cost, calculatedCrewRateData.USData1.Cost, protractor.Key.ENTER);
        expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Total)).toEqual(calculatedCrewRateData.USData1.TotalAfterCost);
      })

      it('Test03 ensure that total is correct when burden is entered for foreman', async () => {
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewValueInGridCell(1, CalculatedCrewRateUSGridColumns.Burden, calculatedCrewRateData.USData1.Burden,protractor.Key.ENTER);
        expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Total)).toEqual(calculatedCrewRateData.USData1.TotalAfterBurden);
      })

      it('Test04 ensure that total is correct when fringe is entered for foreman', async () => {
        await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewValueInGridCell(1, CalculatedCrewRateUSGridColumns.Fringe, calculatedCrewRateData.USData1.Fringe, protractor.Key.ENTER);
        expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Total)).toEqual(calculatedCrewRateData.USData1.Total);
      })

      it('Test05 ensure that average rate per man hour is correct', async () => {
        await addCalculatedCrewRate(2, calculatedCrewRateData.USData2);
        await addCalculatedCrewRate(3, calculatedCrewRateData.USData3);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + calculatedCrewRateData.USData.AverageRatePerManHour);
      })

      it('Test06 ensure that total labor cost is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + calculatedCrewRateData.USData.TotalLaborCost);
      })

      it('Test07 ensure that project total is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + calculatedCrewRateData.USData.ProjectTotal);
      })

      break;

    case 'UK':
      it('Test01 ensure that default value of total hours is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalHours()).toEqual(calculatedCrewRateData.UKData.TotalHours);
      })

      it('Test02 ensure that average rate per man hour is correct', async () => {
        await addCalculatedCrewRate(1, calculatedCrewRateData.UKData1);
        await addCalculatedCrewRate(2, calculatedCrewRateData.UKData2);
        await addCalculatedCrewRate(3, calculatedCrewRateData.UKData3);
        expect(await closeoutDirectLaborPage.getAverageRatePerManHour()).toEqual(browser.params.login.currency + calculatedCrewRateData.UKData.AverageRatePerManHour);
      })

      it('Test03 ensure that total labor cost is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + calculatedCrewRateData.UKData.TotalLaborCost);
      })

      it('Test04 ensure that project total is correct on the footer of the page', async () => {
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + calculatedCrewRateData.UKData.ProjectTotal);
      })
      
      break;
  }
})