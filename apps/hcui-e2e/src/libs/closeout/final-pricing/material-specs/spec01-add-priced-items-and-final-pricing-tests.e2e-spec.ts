import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { commonTakeoffTestData } from "../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../search/utils/search-helper.util";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { CloseoutFinalPricingPage } from "../pages/final-pricing.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec01 - add new priced item and material final pricing  tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddPricedItemAndFinalPricingTests');
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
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
        await addItemsToPicklist([commonTakeoffTestData.searchData1.searchKey], [commonTakeoffTestData.searchData1.size], [commonTakeoffTestData.searchData1.quantity]);
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        await browser.sleep(500);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Chilled Water (Return)');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 45);
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        await browser.sleep(500);
        break;
    }
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  switch (browser.params.login.region) {
    case 'UK':
      it('Test01 ensure that default value of sub-total, total and total cost is correct when a priced item is added', async () => {
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '223.73');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '223.73');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '223.73');
      })

      it('Test02 ensure that sub-total, total and total cost is correct when markup is entered', async () => {
        await closeoutFinalPricingPage.enterMaterialMarkup(0.75);
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '223.73');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '225.41');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '223.73');
      })

      it('Test03 ensure that sub-total, total and total cost is correct when takeoff item is added after marekup is entered', async () => {
        await navigateToTicksheetPage();
        await addItemsToPicklist([commonTakeoffTestData.searchData1.searchKey], [commonTakeoffTestData.searchData1.size], [commonTakeoffTestData.searchData1.quantity]);
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '435.36');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '438.63');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '435.36');
      })
      break;
    case 'US':
      it('Test01 ensure that default value of sub-total, total and total cost is correct when a priced item is added', async () => {
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '1,546.00');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '1,546.00');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '1,546.00');
      })

      it('Test02 ensure that sub-total, total and total cost is correct when tax, overhead and markup are entered', async () => {
        await closeoutFinalPricingPage.enterMaterialTax(2);
        await closeoutFinalPricingPage.enterMaterialOverhead(1.5);
        await closeoutFinalPricingPage.enterMaterialMarkup(0.75);
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '1,546.00');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '1,612.58');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '1,546.00');
      })

      it('Test03 ensure that sub-total, total and total cost is correct when takeoff item is added after marekup is entered', async () => {
        await navigateToTicksheetPage();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 45);
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        await browser.sleep(500);
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '1,829.05');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '1,907.82');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '1,829.05');
      })
      break;
  }
  it('Test04 ensure that view link works fine', async () => {
    await closeoutFinalPricingPage.clickPricedItemsViewLink();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/summary');
  })

})