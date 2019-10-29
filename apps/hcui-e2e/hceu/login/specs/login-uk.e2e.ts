import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimates, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { SystemsPage } from '../../../src/libs/systems/pages/systems.page';

describe('Verify UK Login E2E', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimatesPage.navigate();
    await estimatesPage.hasPageLoaded();
    done();
  });

  it('Test 1 - Ensure labour units drop down not displayed in create estimate screen', async () => {
    await estimatesPage.chooseAndClickCreateEstimateButton();
    await estimatesPage.isLabourUnitsDisplayed().then((actResult) => {
      expect(actResult).toBe(false);
    });
  });

  it('Test 2 - Ensure default US systems not displayed in systems screen', async () => {
    await createNewEstimates(estimateName);
    await drawingsPage.clickSelectSystemButton();
    await systemsPage.isUSDefaultSystemsDisplayed().then((actResult) => {
      expect(actResult).toBe(false);
    });
  });

}); 