import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { async } from 'q';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Validate save button when user is in system defined view', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - When the user is in a system defined view, clicking the save button in the Confirm Save View modal should take the user to the Save Current View As modal', async () => {
    await estimateGridPage.clickConfirmSaveViewOkButton();
    expect(await estimateGridPage.getManageViewModalTitle()).toBe(jsonEstimateGridData.viewPopupTitle.saveAs);
  });

  it('Test02 - Clicking the save button in the Save Current View As modal should redirect the user to the view to which the user has intended to switch to', async () => {
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(
      jsonEstimateGridData.availableViews.twineViews[1]
    );
  });

  it('Test03 - The nelwy created view should be listed under the user defined views', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test04 - The new view should be the updated version of the view from which the changes are made', async () => {
    await estimateGridPage.selectAnUserDefinedView(EstimateGridGlobals.viewName);
    await groupSortPage.clickManageGroupSort();
    expect(await groupSortPage.isGroupByToggleEnabled(0)).toBe(true);
  });

  it('Test05 - The changes made to the newly created view should not affect the existing system defined view from which the current view was derived', async () => {
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    expect(await groupSortPage.isGroupByToggleEnabled(0)).toBe(false);
  });
});
