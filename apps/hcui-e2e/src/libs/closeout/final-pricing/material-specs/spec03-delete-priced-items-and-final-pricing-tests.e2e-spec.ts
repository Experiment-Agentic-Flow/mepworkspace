import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToSummaryPage, navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { commonTakeoffTestData } from "../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../search/utils/search-helper.util";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { CloseoutFinalPricingPage } from "../pages/final-pricing.page";
import { PricedItemsPage, PricedItemsGridColumns } from "../../../summary/pricedItems/pages/priced-items.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec03 - delete priced item and material final pricing  tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeletePricedItemAndFinalPricingTests');
  const systemsPage = new SystemsPage();
  const closeoutPage = new CloseoutPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
  const ticksheetPage = new TicksheetPage();
  const pricedItemsPage = new PricedItemsPage();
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
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterMaterialMarkup(0.75);
        await browser.sleep(1000);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await navigateToSystemsPage();
        await addSystem('Chilled Water (Return)');
        await systemsPage.clickBeginTakeoffButton();
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
        await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1', 45);
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterMaterialTax(2);
        await closeoutFinalPricingPage.enterMaterialOverhead(1.5);
        await closeoutFinalPricingPage.enterMaterialMarkup(0.75);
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
    case 'UK':
      it('Test01 ensure that value of sub-total, total and total cost is correct when a priced item is deleted', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.deleteTakeoffItem(0);
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        await browser.sleep(500);
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '12.10');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '12.19');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '12.10');
      })
      break;
    case 'US':
      it('Test01 ensure that value of sub-total, total and total cost is correct when a priced item is deleted', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.deleteTakeoffItem(0);
        await browser.sleep(500);
        await navigateToCloseoutPage();
        await closeoutPage.clickFinalPricingTab();
        await browser.sleep(500);
        expect(await closeoutFinalPricingPage.getMaterialSubTotal()).toEqual(browser.params.login.currency + '1,262.95');
        expect(await closeoutFinalPricingPage.getMaterialTotal()).toEqual(browser.params.login.currency + '1,317.34');
        expect(await closeoutFinalPricingPage.getMaterialTotalCost()).toEqual(browser.params.login.currency + '1,262.95');
      })
      break;
  }
})