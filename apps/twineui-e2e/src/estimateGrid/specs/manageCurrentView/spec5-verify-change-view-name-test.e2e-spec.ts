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

describe('Verify Manage Current View Options', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]); 
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.saveCurrentViewAs();
    await estimateGridPage.selectAnUserDefinedView(EstimateGridGlobals.viewName);
   });

  afterEach(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  afterAll(async () => {
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to change the view name', async () => {
    await estimateGridPage.clickChangeViewName();
    await estimateGridPage.changeCurrentViewName();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test02 - All the existing estimates should also have the edited name', async () => {
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.expandUserDefinedViews();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test03 - The newly created estimate should also have the edited name', async () => {
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.expandUserDefinedViews();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

});
