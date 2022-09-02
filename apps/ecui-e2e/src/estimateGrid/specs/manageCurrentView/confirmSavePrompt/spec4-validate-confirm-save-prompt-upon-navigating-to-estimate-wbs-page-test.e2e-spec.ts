import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const estimateWbsCreationPage = new EstimateWBSCreationPage();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Validate confirm save prompt upon creating a new estimate WBS when the current view has edited tag', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
  });

  afterAll(async () => {
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Confirm save prompt should be displayed upon creating a new estimate WBS when the current view has got edited tag appended to it', async () => {
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await estimateWbsCreationPage.clickEstimateWBSCreateNewButton();
    await estimateWbsCreationPage.clickEstimateWBSCreateButton();
    expect(await estimateGridPage.getConfirmSaveViewPromptTitle()).toBe(jsonEstimateGridData.viewPopupTitle.confirmSavePrompt);
  });
});
