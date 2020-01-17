import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutSubcontractorsPage } from "../../../src/libs/closeout/pages/closeout-subcontractors.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in subcontractors screen', () => {
  const estimateName = generateUniqueName('UK currency localisation sub contractors');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutSubContractorsPage = new CloseoutSubcontractorsPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickSubContractorsTab();
    await closeoutSubContractorsPage.clickAddSubcontractorGroupButton();
    await closeoutSubContractorsPage.clickAddQuoteButton();
    await closeoutSubContractorsPage.clickUseQuote();
    done();
  });

  it('Test 01 Ensure lump sum displayed in UK currency', async()=>{
    expect(await closeoutSubContractorsPage.getLumpSum()).toContain('£');
  });

  it('Test 02 Ensure sub total displayed in UK currency', async()=>{
    expect(await closeoutSubContractorsPage.getSubTotal()).toContain('£0.00');
  });

  it('Test 03 Ensure total cost displayed in UK currency', async()=>{
    expect(await closeoutSubContractorsPage.getTotalCost()).toContain('£0.00');
  });

  it('Test 04 Ensure estimate total displayed in UK currency', async()=>{
    expect(await closeoutSubContractorsPage.getProjectTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 