import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { addGroupWithQuote, enterNewTaxOverheadAndMarkup, addQuoteWithLumpSum } from "../utils/add-edit-delete-subcontractor-quote-helper.util";

describe('Spec01 - add sub-contractor and quote tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('AddSubContractorAndQuoteTests');
  const closeoutPage = new CloseoutPage();
  const closeoutSubContractorPage = new CloseoutSubcontractorsPage();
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
    await closeoutSubContractorPage.addSubContractorGroup(1);
    await closeoutSubContractorPage.addQuoteToTheGroup(1, 1);
    expect(await closeoutSubContractorPage.getSubTotalForTheGroup(1)).toContain('Not Calculated');
    expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain('Not Calculated');
    expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
  })

  it('Test02 ensure that sub-total, total and project total are correct when lumpsum is entered and the quote is used', async () => {
    await closeoutSubContractorPage.enterNewLumpSum(1, 1, '450.00');
    await closeoutSubContractorPage.clickUseQuoteLink(1, 1);
    expect(await closeoutSubContractorPage.getSubTotalForTheGroup(1)).toContain(browser.params.login.currency + '450.00');
    expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '450.00');
    expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '450.00');
  })

  it('Test03 ensure that sub-total and total are correct when one more quote with lumpsum is added to the group and this quote is not used', async () => {
    await addQuoteWithLumpSum(1, 2, '100.00', false);
    expect(await closeoutSubContractorPage.getSubTotalForTheGroup(1)).toContain(browser.params.login.currency + '450.00');
    expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '450.00');
  })

  it('Test04 ensure that projetc total is correct when one more group and a quote with lumpsum is added to the group and this quote is used', async () => {
    await addGroupWithQuote(2,'500.00', true);
    expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '950.00');
  })

  it('Test05 ensure that total is correct when tax, overhead and markup are entered and this quote is used', async () => {
    await enterNewTaxOverheadAndMarkup(1, '2','1','2');
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '459.00');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '959.00');
        break;
      case 'US':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '472.86');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '972.86');
        break;
    }
  })
})