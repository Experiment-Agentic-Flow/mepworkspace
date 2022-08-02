import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser } from 'protractor';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { async } from 'q';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const jsonEstimateGridData = require('../../../testData/data.json');

const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

describe('Confirm delete est WBS modal ok and cancel button validations', () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.clickEstimateWBSBreadcrumb();
  });

  beforeEach(async () => {
    await estimateWbsCreationPage.clickEstimateWBSMoreButton(0);
    await estimateWbsCreationPage.clickEstimateWBSMoreDeleteOption(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the cancel button should not delete the corresponding est WBS', async () => {
    await estimateWbsCreationPage.clickEstimateWBSDeleteConfModalCancelButton();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    expect(await estimateWbsCreationPage.getListOfEstimateWBSes()).toEqual([EstimateWBSGlobals.estimateWBSName]);
  });

  it('Test02 - Clicking on the ok button should delete the corresponding est WBS which is not in use', async () => {
    await estimateWbsCreationPage.clickEstimateWBSDeleteConfModalOkButton();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    expect(await estimateWbsCreationPage.getListOfEstimateWBSes()).toEqual([]);
  });

});