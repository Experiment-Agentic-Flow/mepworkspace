import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimates, deleteEstimate,clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';
import { CreateEstimatePopUpPage } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";

describe('Verify UK Login E2E', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    done();
  });

  it('Test 1 - Ensure labour units drop down not displayed in create estimate screen', async () => {
    await estimatesPage.navigate();
    await clickCreateEstimateOrCreateFirstEstimateButton();
    expect(await estimatesPage.isLabourUnitsDisplayed()).toBe(false);
  });

  it('Test 2 - Ensure default US systems not displayed in systems screen', async () => {
    await createEstimatePopUpPage.cancelEstimate();
    await createNewEstimates(estimateName);
    await drawingsPage.clickSelectSystemButton();
    expect(await systemsPage.isUSDefaultSystemsDisplayed()).toBe(false);
  });

}); 