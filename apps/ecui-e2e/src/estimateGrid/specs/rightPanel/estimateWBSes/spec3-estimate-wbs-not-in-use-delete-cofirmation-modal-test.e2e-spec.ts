import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser } from 'protractor';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const jsonEstimateGridData = require('../../../testData/data.json');

const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

describe('Estimate WBS not in use delete confirmation modal', () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await estimateWBSLandingPage.clickEstimateWBSBreadcrumb();
  });

  afterAll(async () => {
    await estimateWbsCreationPage.clickEstimateWBSDeleteConfModalCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking the more-delete option of an est WBS which is not in use should display the confirmation modal', async () => {
    await estimateWbsCreationPage.clickEstimateWBSMoreButton(0);
    await estimateWbsCreationPage.clickEstimateWBSMoreDeleteOption(0);
    expect(await estimateWbsCreationPage.isEstimateWBSDeleteConfModalDisplayed()).toBe(true);
  });

  it('Test02 - Verify the title of Confirm Delete Estimate WBS dialog box when the corresponding est WBS is not in use', async () => {
    expect(await estimateWbsCreationPage.getConfirmDeleteEstimateWBSModalTitle()).toBe(jsonEstimateGridData.confirmDeleteEstimateWBSModal.titleNotInUse);
  });

  it('Test03 - Verify the description of Confirm Delete Estimate WBS dialog box when the corresponding est WBS is not in use', async () => {
    expect(await estimateWbsCreationPage.getConfirmDeleteEstimateWBSDialogDescription()).toBe(jsonEstimateGridData.confirmDeleteEstimateWBSModal.description1NotInUse + EstimateWBSGlobals.estimateWBSName + jsonEstimateGridData.confirmDeleteEstimateWBSModal.description2NotInUse );
  });

});