import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Expand collapse sort row in right panel', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await groupSortPage.clickManageGroupSort();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - By default, each Group/Sort row listed in the right panel should be in the expanded state', async () => {
    expect(await groupSortPage.areAllTheSortGroupRowsExpanded()).toBe(true);
  });

  it('Test02 - The user should be able to collapse the Group/Sort row by clicking on the corresponding expand/collapse icon', async () => {
    await groupSortPage.clickExpandCollapseSortRow(0);
    expect(await groupSortPage.isSortGroupRowExpanded(0)).toBe(false);
  });

  it('Test03 - The collapsed Group/Sort row should remain to be in the collapsed state unless the user switches between different views', async () => {
    await estimateRightPanelPage.clickXButtonRightPanel();
    await groupSortPage.clickManageGroupSort();
    expect(await groupSortPage.isSortGroupRowExpanded(0)).toBe(false);
  });

  it('Test04 - The user should be able to expand the Group/Sort row by clicking on the corresponding expand/collapse icon', async () => {
    await groupSortPage.clickExpandCollapseSortRow(0);
    expect(await groupSortPage.isSortGroupRowExpanded(0)).toBe(true);
  });
});
