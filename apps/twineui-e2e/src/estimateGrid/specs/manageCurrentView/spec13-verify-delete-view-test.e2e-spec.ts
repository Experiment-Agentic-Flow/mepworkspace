import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../testData/data.json');

let viewWithEditedTag: string;

describe('Verify Delete Current View Options', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.saveCurrentViewAs();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The deleted view should not be displayed in the list of user-defined views of current estimate', async () => {
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);    
  });

  it('Test02 - The deleted view should not be displayed in the list of user-defined views of all existing estimates', async () => {
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);  
  });

  it('Test03 - The deleted view should not be displayed in the list of user-defined views of newly created estimate', async () => {
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(EstimateGridGlobals.viewName);
  });

  it('Test04 - After deleting the current view user should get navigated to the Takeoff view', async () => {
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    expect(await estimateGridPage.isTakeoffViewOptionAvailable()).toBe(true);
  });

  it('Test05 - User should be able to delete a user-defined view with edited tag', async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    viewWithEditedTag = await estimateGridPage.getAvailableViewsComboboxSelectedValue();
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    expect(await estimateGridPage.isTakeoffViewOptionAvailable()).toBe(true);
  });

  it('Test06 - User should be navigated to Takeoff view when a Default view is deleted', async () => {
    await estimateGridPage.clickSetAsDefaultOptionFromManageViews();
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    expect(await estimateGridPage.isTakeoffViewOptionAvailable()).toBe(true);
  });

});