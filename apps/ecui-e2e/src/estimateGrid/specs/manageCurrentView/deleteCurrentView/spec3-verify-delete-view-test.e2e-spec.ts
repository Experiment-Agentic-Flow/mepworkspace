import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Delete current view', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    await estimateGridPage.clickSetAsDefaultOptionFromManageViews();
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to delete a view with edited tag', async () => {
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    await estimateGridPage.deleteViewByPressingEnterKeyAfterTypingInDeleteText();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);
  });

  it('Test02 - Upon deleting the current view, takeoff view has to be displayed', async () => {
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.takeoffList);
  });

  it('Test03 - Upon navigating to any existing estimate, takeoff view has to be displayed if the default was deleted', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.takeoffList);
  });

  it('Test04 - Upon navigating to any existing estimate, the deleted view should not be listed in the available views dropdown list', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);  
  });

  it('Test05 - The deleted view should not be seen in the future estimates as well', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);
  });

});