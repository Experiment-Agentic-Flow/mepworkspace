import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { CloseoutFinalPricingPage } from "../../../closeout/final-pricing/pages/final-pricing.page";
import { addGroupWithQuote, enterNewTaxOverheadAndMarkup, addQuoteWithLumpSum } from "../utils/add-edit-delete-subcontractor-quote-helper.util";

describe('Spec04 - delete sub-contractor and quote tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeleteSubContractorAndQuoteTests');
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

  it('Test01 ensure that sub-toal for the group is correct after quote is deleted', async () => {
    await closeoutSubContractorPage.deleteQuote(1, 1);
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '0.00');
     })

  it('Test02 ensure that total for the group is correct after quote is deleted', async () => {
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '0.00');
     })

  it('Test03 ensure that project total is correct after quote is deleted', async () => {
    switch (browser.params.login.region) {
      case 'UK':
       
    expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
    await closeoutFinalPricingPage.clickSubContractorsViewLink();
        break;
      case 'US':
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
        break;
    }
    await closeoutFinalPricingPage.clickSubContractorsViewLink();
  })

  it('Test04 delete sub-contractor group and ensure that project total is correct', async () => {
    await closeoutSubContractorPage.deleteGroup(1);
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '0.00');
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '0.00');
    expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
    
  })
})