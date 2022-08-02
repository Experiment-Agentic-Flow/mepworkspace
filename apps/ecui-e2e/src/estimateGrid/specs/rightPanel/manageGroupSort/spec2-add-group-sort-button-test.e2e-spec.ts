import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { browser } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Add group sort button validation', () => {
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

  it('Test01 - The initial focus should be on the Add Group/Sort button', async () => {
    expect(
      await browser.driver
        .switchTo()
        .activeElement()
        .getAttribute('id')
    ).toBe(jsonEstimateGridData.rightPanel.addGroupSortButtonId);
  });

  it('Test02 - Clicking the Add Group/Sort button should add new Group/Sort row at the bottom of the Manage Group/Sort panel', async () => {
    await groupSortPage.clickAddGroupSort();
    expect(await groupSortPage.getGroupSortRowCount()).toEqual(3);
  });

  it('Test03 - Without selecting a field to sort on from the newly added sort row, the user should not be allowed to add another new sort row by clicking on Add Group/Sort button', async () => {
    await groupSortPage.clickAddGroupSort();
    expect(await groupSortPage.getGroupSortRowCount()).toEqual(3);
  });

  it('Test04 - There should not be any empty sort rows when the user reopens the Manage Group/Sort panel', async () => {
    await estimateRightPanelPage.clickXButtonRightPanel();
    await groupSortPage.clickManageGroupSort();
    expect(await groupSortPage.getGroupSortRowCount()).toEqual(2);
  });
});
