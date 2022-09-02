import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Newly added sort row fundamental checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.clickAddGroupSort();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The cursor focus should be in the text input area of select field drop-down as soon as the user clicks Add Group/Sort button', async () => {
    expect(await estimateGridPage.isSearchTextInputInsertColModalOrSortGroupByDropdownBorderBottomBlue(1)).toBe(true);
  });

  it('Test02 - In the newly added sort row, sort ascending icon should be in the selected state by default', async () => {
    expect(await groupSortPage.isSortAscendingIconInSelectedState(2)).toBe(true);
  });

  it('Test03 - In the newly added sort row, group by toggle should be in the enabled state by default', async () => {
    expect(await groupSortPage.isGroupByToggleEnabled(2)).toBe(true);
  });

  it('Test04 - The newly added sort row should be in the expanded state by default', async () => {
    expect(await groupSortPage.isSortGroupRowExpanded(2)).toBe(true);
  });
});
