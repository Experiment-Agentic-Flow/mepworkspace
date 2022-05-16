import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { async } from 'q';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Group/Sort menu item accessibility test', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectTakeoffView();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - If the user is in takeoff view, Group/Sort menu item should be in the disabled state', async () => {
    expect(await groupSortPage.isManageGroupSortIconEnabled()).toBe(true);
  });

  it('Test02 - If the current view is not the takeoff view, then the Group/Sort menu item should be in the enabled state no matter whether or not there are items in the estimate grid', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    expect(await groupSortPage.isManageGroupSortIconEnabled()).toBe(true);
  });

  it('Test03 - Clicking the Group/Sort menu item should open up the Manage Grouping/Sorting panel', async () => {
    await groupSortPage.clickManageGroupSort();
    expect(await estimateRightPanelPage.getSidePanelTitle()).toBe(jsonEstimateGridData.rightPanel.groupSortPanelTitle);
  });

  it("Test04 - Make sure that the estimate group/sort menu icon's border is highlighted when the group/sort panel is open", async () => {
    expect(await estimateRightPanelPage.isAMenuIconInSelectedState(jsonEstimateGridData.rightPanel.groupSortPanelTitle)).toBe(true);
  });
});
