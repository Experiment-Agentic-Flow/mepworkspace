import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { addGroupWithQuote, enterNewTaxOverheadAndMarkup, addQuoteWithLumpSum } from "../utils/add-edit-delete-subcontractor-quote-helper.util";

describe('Spec04 - delete sub-contractor and quote tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('DeleteSubContractorAndQuoteTests');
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
    await addGroupWithQuote(1, '789.00', true);
    await addGroupWithQuote(2, '211.00', true);
    await enterNewTaxOverheadAndMarkup(1, '2', '1', '2');
    await enterNewTaxOverheadAndMarkup(2, '2', '1', '2');
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-toal for the group is correct after quote is deleted', async () => {
    await closeoutSubContractorPage.deleteQuote(1, 1);
    expect(await closeoutSubContractorPage.getSubTotalForTheGroup(1)).toContain('Not Calculated');
  })

  it('Test02 ensure that total for the group is correct after quote is deleted', async () => {
    expect(await closeoutSubContractorPage.getTotalCostForTheGroup(1)).toContain('Not Calculated');
  })

  it('Test03 ensure that project total is correct after quote is deleted', async () => {
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '215.22');
        break;
      case 'US':
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '221.72');
        break;
    }
    await addQuoteWithLumpSum(1, 1, '789.00', true);
  })

  it('Test04 delete sub-contractor group and ensure that project total is correct', async () => {
    await closeoutSubContractorPage.deleteGroup(2);
    switch (browser.params.login.region) {
      case 'UK':
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '804.78');
        break;
      case 'US':
        expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '829.08');
        break;
    }
  })
})