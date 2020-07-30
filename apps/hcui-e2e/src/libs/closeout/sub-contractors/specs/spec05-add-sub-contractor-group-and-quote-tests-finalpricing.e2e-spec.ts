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

describe('Spec05 - add sub-contractor and quote tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddSubContractorAndQuoteTestsforfinalpricing');
  const closeoutPage = new CloseoutPage();
  const closeoutSubContractorPage = new CloseoutSubcontractorsPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
  let projectTotal;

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
    projectTotal = await closeoutSubContractorPage.getProjectTotal();
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-total, total and project total are correct when a sub-cotractor group with a quote is added - quote is not used', async () => {
    await closeoutSubContractorPage.addSubContractorGroup();
    await closeoutSubContractorPage.addQuoteToTheGroup(1, 1);
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '0.00');
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '0.00');
    expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
    await closeoutFinalPricingPage.clickSubContractorsViewLink();
        })

  it('Test02 ensure that sub-total, total and project total are correct when lumpsum is entered and the quote is used', async () => {
    await closeoutSubContractorPage.enterNewLumpSum(1, 1, '450.00');
    await closeoutSubContractorPage.clickUseQuoteLink(1, 1);
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '450.00');
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '450.00');
    expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '450.00');
    await closeoutFinalPricingPage.clickSubContractorsViewLink();
})

  it('Test03 ensure that sub-total and total are correct when one more quote with lumpsum is added to the group and this quote is not used', async () => {
    await addQuoteWithLumpSum(1, 2, '100.00', false);
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '450.00');
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '450.00');
    expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '450.00');
    await closeoutFinalPricingPage.clickSubContractorsViewLink();
  })

  it('Test04 ensure that projetc total is correct when one more group and a quote with lumpsum is added to the group and this quote is used', async () => {
    await closeoutSubContractorPage.addSubContractorGroup();
    await closeoutSubContractorPage.addQuoteToTheGroup(2, 1);
    await closeoutSubContractorPage.enterNewLumpSum(2, 1, '500.00');
    await closeoutSubContractorPage.clickUseQuoteLink(2, 1);
    
    await addGroupWithQuote(2,'500.00', true);
    await closeoutPage.clickFinalPricingTab();
    expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '950.00');
    expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '950.00');
    expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '950.00');
    await closeoutFinalPricingPage.clickSubContractorsViewLink();
      })

  it('Test05 ensure that total is correct when tax, overhead and markup are entered and this quote is used', async () => {
    await enterNewTaxOverheadAndMarkup(1, '2','1','2');
    switch (browser.params.login.region) {
      case 'UK':
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '959.00');
        await closeoutFinalPricingPage.enterSubContractorsAdjustment(2);
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '978.18');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '978.18');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
             break;
      case 'US':
        await closeoutPage.clickFinalPricingTab();
        expect(await closeoutFinalPricingPage.getSubContractorsSubTotal()).toContain(browser.params.login.currency + '972.86');
        await closeoutFinalPricingPage.enterSubContractorsAdjustment(2);
        expect(await closeoutFinalPricingPage.getSubContractorsTotal()).toContain(browser.params.login.currency + '992.32');
        expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '992.32');
        await closeoutFinalPricingPage.clickSubContractorsViewLink();
        break;
    }
  })
})