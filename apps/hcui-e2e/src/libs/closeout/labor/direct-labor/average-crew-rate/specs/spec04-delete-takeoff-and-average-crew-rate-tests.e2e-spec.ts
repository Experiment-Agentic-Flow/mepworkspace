import { browser } from "protractor";
import { generateUniqueName } from "../../../../../common/utils/name-helper.util";
import { login } from "../../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToSystemsPage, navigateToTicksheetPage } from "../../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage } from "../../pages/closeout-direct-labor.page";
import { commonTakeoffTestData } from "../../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { averageCrewRateData } from "../test-data/average-crew-rate-grid-data";
import { TicksheetPage } from "../../../../../ticksheet/pages/ticksheet.page";
import { addAverageCrewRate } from "../utils/add-average-crew-rate-helper.utils";
import { SecondaryNavigationPage } from "../../../../../common/pages/secondary-navigation.page";

describe('Spec04 - delete takeoff and average crew rate tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeleteTakeoffAndAverageCrewRateTests');
  const systemsPage = new SystemsPage();
  const ticksheetPage = new TicksheetPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        await navigateToSystemsPage();
        await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
        await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
        await addItemsToPicklist([commonTakeoffTestData.searchData1.picklistitem], [commonTakeoffTestData.searchData1.searchKey], [commonTakeoffTestData.searchData1.size], [commonTakeoffTestData.searchData1.quantity]);
        await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
        await addAverageCrewRate(1, averageCrewRateData.UKData1);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Chilled Water (Return)');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 45);
        await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
        await addAverageCrewRate(1, averageCrewRateData.USData1);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that total labor cost and project total are correct when labor value for a takeoff item is edited in summary ', async () => {
    await navigateToTicksheetPage();
    await ticksheetPage.deleteTakeoffItem(0);
    await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
    switch (browser.params.login.region) {
      case 'US':
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '137.03');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,399.98');
        break;
      case 'UK':
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '3.00');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '14.65');
        break;
    }
  })

  it('Test02 ensure that total labor cost and project total are correct when cost is edited', async () => {
    switch (browser.params.login.region) {
      case 'US':
        await addAverageCrewRate(1, averageCrewRateData.USData3);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '2,763.90');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '4,026.85');
        break;
      case 'UK':
        await addAverageCrewRate(1, averageCrewRateData.UKData4);
        expect(await closeoutDirectLaborPage.getTotalLaborCost()).toEqual(browser.params.login.currency + '90.60');
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '102.25');
        break;
    }
  })
})