import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { browser } from "protractor";
import { CloseoutSubcontractorsPage } from "../pages/closeout-sub-contractor.page";
import { addGroupWithQuote } from "../utils/add-edit-delete-subcontractor-quote-helper.util";

describe('Spec02 - rename sub-contractor and quote tests - region ' + browser.params.login.region, () => {
  const estimateName = generateUniqueName('RenameSubContractorAndQuoteTests');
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
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that sub-contractor groups are renamed successfully', async () => {
    await closeoutSubContractorPage.renameGroup(1,'SubContractorGroup1');
    await closeoutSubContractorPage.renameGroup(2,'SubContractorGroup2');
    await browser.sleep(500);

    await navigateToSummaryPage();
    await navigateToCloseoutPage();
    await closeoutPage.clickSubContractorsTab();

    expect(await closeoutSubContractorPage.getAllSubContractorGroupNames()).toEqual(['SubContractorGroup1','SubContractorGroup2']);
  })

  it('Test02 ensure that total cost for each group is correct after groups are renamed', async () => {
    expect(await closeoutSubContractorPage.getTotalCostForEachGroup()).toEqual(['Total Cost ' + browser.params.login.currency+'789.00','Total Cost ' + browser.params.login.currency+'211.00']);
  })

  it('Test03 ensure that quotes are renamed successfully', async () => {
    await closeoutSubContractorPage.renameQuote(1, 1,'Group1Quote1');
    await closeoutSubContractorPage.renameQuote(2, 1,'Group2Quote1');
    await browser.sleep(500);

    await navigateToSummaryPage();
    await navigateToCloseoutPage();
    await closeoutPage.clickSubContractorsTab();

    expect(await closeoutSubContractorPage.getFirstQuoteNameForEachGroup()).toEqual(['Group1Quote1','Group2Quote1']);
  })

  it('Test04 ensure that total cost for each group is correct after quotes are renamed', async () => {
    expect(await closeoutSubContractorPage.getTotalCostForEachGroup()).toEqual(['Total Cost ' + browser.params.login.currency+'789.00','Total Cost ' + browser.params.login.currency+'211.00']);
  })

  it('Test05 ensure that project total is correct after groups and quotes are renamed', async () => {
    expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency+'1,000.00');
  })
})