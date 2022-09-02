import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const jsonEstimateGridData = require('../../../testData/data.json');

const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

describe('Verify the order of est WBSes listed in the Est WBS panel', () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createMultipleEstimateWBSes();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Make sure that the estimate WBSes are listed in the order of creation', async () => {
    await estimateWbsCreationPage.getListOfEstimateWBSes();
    expect(await EstimateWBSGlobals.listOfEstimateWBSNames[2]).toBe(EstimateWBSGlobals.estimateWBSName);
  });

});