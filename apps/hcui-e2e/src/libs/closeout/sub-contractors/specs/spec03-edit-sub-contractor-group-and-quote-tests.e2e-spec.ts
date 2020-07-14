import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { addGroupWithQuote, enterNewTaxOverheadAndMarkup, addQuoteWithLumpSum } from "../utils/add-edit-delete-subcontractor-quote-helper.util";

describe('Spec03 - edit sub-contractor and quote tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('EditSubContractorAndQuoteTests');
  const closeoutPage = new CloseoutPage();
  const closeoutSubContractorPage = new CloseoutSubcontractorsPage();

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
    await addGroupWithQuote(2, '211.00', true);
    await enterNewTaxOverheadAndMarkup(1,'2','1','2');
    await enterNewTaxOverheadAndMarkup(2,'2','1','2');
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-total for the group is correct when lumpsum is changed', async () => {
    await closeoutSubContractorPage.enterNewLumpSum(1,1,'999.00');
    expect(await closeoutSubContractorPage.getSubTotalForTheGroup(1)).toContain(browser.params.login.currency+'999.00')
  })

  it('Test02 ensure that total cost for the group and project total are correct when lumpsum is changed - group1', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '1,018.98');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,234.20');
        break;
      case 'US':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '1,049.75');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,271.47');
        break;
    }
  })

  it('Test03 ensure that total cost for the group and project total are correct when tax, overhead, markup are changed - group2', async () => {
    await enterNewTaxOverheadAndMarkup(2,'1.5','0.9','1.8');
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(2)).toContain(browser.params.login.currency + '214.80');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,233.78');
        break;
      case 'US':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(2)).toContain(browser.params.login.currency + '219.98');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '1,269.73');
        break;
    }
  })

  it('Test04 ensure that total cost for the group and project total are correct when new quote is added and used', async () => {
    await addQuoteWithLumpSum(1, 2,'399.99',true);
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '407.99');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '622.79');
        break;
      case 'US':
        expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain(browser.params.login.currency + '420.31');
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '640.29');
        break;
    }
  })
})