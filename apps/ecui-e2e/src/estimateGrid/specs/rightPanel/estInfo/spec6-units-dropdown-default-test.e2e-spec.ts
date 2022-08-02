import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateCreationGlobals } from '../../../../globals/estimate-creation-global';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { EstimateCreationPage } from '../../../../estimateCreationWizard/pages/estimate-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateGridPage = new EstimateGridPage();
const estimateCreationPage = new EstimateCreationPage();

describe('Estimate info - Units default validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - By default, the unit defined during the creation process should be populated in the units dropdown in estimate info panel', async () => {
    await estimateCreationPage.getUnitsDropdownValue();
    expect(await EstimateCreationGlobals.unit).toBe('box');
  });

  it('Test02 - By default, the unit defined during the creation process should be populated in the estimate grid totals bar', async () => {
    expect(await estimateGridPage.getEstimateUnitFromTotalsBar()).toBe(EstimateCreationGlobals.unit);
  });
});
