import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimates, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutBreakdownFactoringPage } from "../../../src/libs/closeout/pages/closeout-breakdown-factoring.page";

describe('Verify UK currency in breakdown refactoring screen', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e breakdown factoring');
  const closeoutPage = new CloseoutPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimates(estimateName);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickBreakdownFactoringStartButton();
    done();
  });

  it('Test 01 Ensure estimate total displayed in UK currency', async()=>{
    expect(await closeoutBreakdownFactoringPage.getProjectTotal()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 