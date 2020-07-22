import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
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
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - User should be able to delete a user-defined view with edited tag', async () => {
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    await estimateGridPage.deleteViewByPressingEnterKeyAfterTypingInDeleteText();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);
  });

  it('Test02 - After deleting the current view user should get navigated to the Takeoff view', async () => {
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.takeoffList);
  });

  it('Test03 - User should be navigated to Takeoff view when a Default view is deleted', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.takeoffList);
  });

  it('Test04 - The deleted view should not be displayed in the list of user-defined views of all existing estimates', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);  
  });

  it('Test05 - The deleted view should not be displayed in the list of user-defined views of newly created estimate', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);
  });

});