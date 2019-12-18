import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimates, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { LabourPage } from "../../../src/libs/closeout/pages/closeout-labour.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";

describe('Verify UK currency in labour screen', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e labour');
  const closeoutPage = new CloseoutPage();
  const labourPage = new LabourPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimates(estimateName);
    await secondaryNavigationPage.clickCloseoutLink();
    done();
  });

  it('Test 01 Ensure total labour cost value displayed in UK currency', async()=>{
    expect(await labourPage.getTotalLabourCost()).toContain('£0.00');
  });

  it('Test 02 Ensure estimate total value displayed in UK currency', async()=>{
    expect(await labourPage.getProjectTotal()).toContain('£0.00');
  });

  it('Test 03 Ensure direct labour total cost displayed in UK currency', async()=>{
    expect(await labourPage.getDirectLabourTotalCost()).toContain('£0.00');
  });

  it('Test 04 Ensure breakdown factoring total cost displayed in UK currency', async()=>{
    expect(await labourPage.getBreakdownFactoringTotalCost()).toContain('£0.00');
  });

  it('Test 05 Ensure indirect labour total cost displayed in UK currency', async()=>{
    expect(await labourPage.getIndirectLabourTotalCost()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 