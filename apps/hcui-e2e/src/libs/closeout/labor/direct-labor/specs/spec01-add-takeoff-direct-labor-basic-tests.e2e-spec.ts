import { browser } from "protractor";
import { generateUniqueName } from "../../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../../pages/closeout.page";
import { login } from "../../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage } from "../../../../common/utils/navigation-helper.util";
import { CloseoutDirectLaborPage } from "../pages/closeout-direct-labor.page";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../search/utils/search-helper.util";
import { addSystem } from "../../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { commonTakeoffTestData } from "../../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { directLaborData } from "../test-data/direct-labor-data";

describe('Spec01 - add takeoff and direct labor tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddTakeoffAndDirectLaborTests');
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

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
        browser.sleep(1000);
        await addItemsToPicklist([commonTakeoffTestData.searchData2.picklistitem], [commonTakeoffTestData.searchData2.searchKey], [commonTakeoffTestData.searchData2.size], [commonTakeoffTestData.searchData2.quantity]);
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
      it('Test01 ensure that default value of total hours is correct on the footer of the page when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLaborFooter()).toEqual(directLaborData.USDataDefaultDirectLabor.TotalHours);
      });

      it('Test02 ensure that total labor cost is correct on the footer of the page when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalCostDirectLaborFooter()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.TotalCost);
      });

      it('Test03 ensure that project total is correct on the footer of the page when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.ProjectTotal);
      });

      it('Test04 ensure that total hours is correct on direct labor container when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLabor()).toEqual(directLaborData.USDataDefaultDirectLabor.TotalHours);
      });

      it('Test05 ensure that total cost is correct on direct labor container when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalCostDirectLabor()).toEqual(browser.params.login.currency + directLaborData.USDataDefaultDirectLabor.TotalCost);
      });

      break;

    case 'UK':
      it('Test01 ensure that default value of total hours is correct on the footer of the page when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLaborFooter()).toEqual(directLaborData.UKDataDefaultDirectLabor.TotalHours);
      });

      it('Test02 ensure that total labor cost is correct on the footer of the page when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalCostDirectLaborFooter()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.TotalCost);
      });

      it('Test03 ensure that project total is correct on the footer of the page when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.ProjectTotal);
      });

      it('Test04 ensure that total hours is correct on direct labor container when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalHoursDirectLabor()).toEqual(directLaborData.UKDataDefaultDirectLabor.TotalHours);
      });

      it('Test05 ensure that total cost is correct on direct labor container when a new takeoff item is added', async () => {
        expect(await closeoutDirectLaborPage.getTotalCostDirectLabor()).toEqual(browser.params.login.currency + directLaborData.UKDataDefaultDirectLabor.TotalCost);
      });

      break;
  }
});