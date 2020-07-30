import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { CloseoutFinalPricingPage } from "../../../closeout/final-pricing/pages/final-pricing.page";
import { addGroupWithQuote, enterNewTaxOverheadAndMarkup, addQuoteWithLumpSum } from "../utils/add-edit-delete-subcontractor-quote-helper.util";

describe('Spec06 - edit sub-contractor and quote tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditSubContractorAndQuoteTests');
  const closeoutPage = new CloseoutPage();
  const closeoutSubContractorPage = new CloseoutSubcontractorsPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();

  beforeAll(async (done) => {
    await login();
    switch (browser.params.login.region) {
      case 'UK':
        await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
        break;
      case 'US':
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);   
        break;
    }

    await navigateToCloseoutPage();
    await closeoutPage.clickSubContractorsTab();
    await addGroupWithQuote(1,'789.00', true);
    await enterNewTaxOverheadAndMarkup(1,'2','1','2');
    await closeoutPage.clickFinalPricingTab();
        await closeoutFinalPricingPage.enterSubContractorsAdjustment(2);  
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
        done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-total for the group is correct when lumpsum is changed', async () => {
    await closeoutSubContractorPage.enterNewLumpSum(1,1,'999.00');
    await closeoutPage.clickFinalPricingTab();

    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '1,018.98');
        await closeoutFinalPricingPage.enterSubContractorsAdjustment(5);
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '1,069.93');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,069.93');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
        break;
      case 'US':
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '1,049.75');
        await closeoutFinalPricingPage.enterSubContractorsAdjustment(5);
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '1,102.24');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,102.24');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
       break;
    }

  })

 

  it('Test03 ensure that total cost for the group and project total are correct when tax, overhead, markup are changed - group2', async () => {
    await enterNewTaxOverheadAndMarkup(2,'1.5','0.9','1.8');
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '1,016.98');
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '1,067.83');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,067.83');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
        break;
      case 'US':
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '1,041.53');
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '1,093.61');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,093.61');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
        break;
    }
  })

  it('Test04 ensure that total cost for the group and project total are correct when new quote is added and used', async () => {
    await addQuoteWithLumpSum(1, 2,'399.99',true);
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '406.18');
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '426.49');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '426.49');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
        break;
      case 'US':
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '407.99');
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '428.39');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '428.39');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
        break;
    }
  })
})