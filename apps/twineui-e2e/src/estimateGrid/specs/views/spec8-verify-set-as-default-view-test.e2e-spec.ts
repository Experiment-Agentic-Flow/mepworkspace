import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { async } from 'q';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../testData/data.json');

let viewWithEditedTag: string;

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
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    viewWithEditedTag = await estimateGridPage.getAvailableViewsComboboxSelectedValue();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to set a view as default view when it has edited tag appended to it', async () => {
    await estimateGridPage.clickSetAsDefaultOptionFromManageViews();
    await estimateGridPage.saveCurrentViewAs();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(viewWithEditedTag);
  });

  it('Test02 - The user should be able to change the default view', async () => {
    await estimateGridPage.setAViewAsDefaultView(EstimateGridGlobals.viewName);
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test03 - Set as default view option should be in the disabled state when the current view is the default view', async () => {
    await estimateGridPage.clickAvailableViewsCombobox();
    await estimateGridPage.clickManageCurrentViewOption();
    expect(await estimateGridPage.isSetAsDefaultViewOptionEnabled()).toBe(false);
  });

  it('Test04 - On initial page load, all the existing estimates should land in the view which has been marked as the default view', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test05 - The newly created estimate should land in the view which has been marked as the default view', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });
});
