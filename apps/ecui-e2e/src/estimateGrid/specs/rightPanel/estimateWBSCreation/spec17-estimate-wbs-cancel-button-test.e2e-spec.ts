import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Validate estimate WBS cancel button', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.getEstimateWBSNameInputText();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - By default, Cancel button should be in the enabled state', async () => {
    expect(await estimateWbsCreationPage.isCancelButtonEnabled()).toBe(true);
  });

  it('Test02 - Clicking the cancel button should take the user back to the list of estimate WBSes', async () => {
    await estimateWbsCreationPage.clickEstimateWBSCreationCancelButton();
    expect(await estimateRightPanelPage.getSidePanelTitle()).toBe(
      jsonEstimateGridData.rightPanel.estimateWBSLevelPanelTitle
    );
  });
});
