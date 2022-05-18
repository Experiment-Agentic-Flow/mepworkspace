import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Validate newly created est WBSes listed in the est WBS panel', () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Newly created estimate WBS should be listed in the estimate WBS panel', async () => {
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.clickEstimateWBSBreadcrumb();
    expect(await estimateWbsCreationPage.getNewlyCreatedEstimateWBSNameFromEstWBSPanel()).toBe(EstimateWBSGlobals.estimateWBSName);
  });

  it('Test02 - Verify the more menu content of an estimate WBS', async () => {
    expect(await estimateWbsCreationPage.getMoreMenuOptions(0)).toEqual(jsonEstimateGridData.moreMenu.estWBS);
  });

  it('Test03 - Clicking on the estimate WBS should take the user to the corresponding estimate WBS landing page', async () => {
    await estimateWbsCreationPage.clickEstimateWBSByIndex(0);
    expect(await estimateWBSLandingPage.getEstimateWBSTableNameFromTheBreadcrumb()).toBe(EstimateWBSGlobals.estimateWBSName.toUpperCase());
  });

});