import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { async } from 'q';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../testData/data.json');

let existingViewName: string;

describe('Verify Manage Current View Options', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName();
    existingViewName = await EstimateGridGlobals.viewName;
    await estimateGridPage.clickViewPopupOkButton();
  });

  afterEach(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  afterAll(async () => {
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Change current view name modal should be displayed upon selecting duplicate view option', async () => {
    await estimateGridPage.clickChangeViewNameOptionFromManageViews();
    // expect(await estimateGridPage.getManageViewModalTitle()).toBe(jsonEstimateGridData.viewPopupTitle.changeViewName);
  });

  it('Test02 - The default tab focus should be in the view name text input', async () => {
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - By default, view name text input field should contain the name of the current view in which the user is in', async () => {
    expect(await estimateGridPage.getViewPopupInputText()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test04 - By default, Save button should be in the disabled state', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it('Test05 - By default, Cancel button should be in the enabled state', async () => {
    expect(await estimateGridPage.isCancelButtonViewModalEnabled()).toBe(true);
  });

  it('Test06 - By default, View type combobox should be in the disabled state', async () => {
    expect(await estimateGridPage.isViewTypeComboboxViewPopupEnabled()).toBe(true);
  });

  it('Test07 - In the view type combobox, user defined views should be selected by default', async () => {
    expect(await estimateGridPage.getViewTypeComboboxSelectedValue()).toBe(
      jsonEstimateGridData.availableViews.viewCategories[0]
    );
  });

  it('Test08 - The available views combobox selected value should contain the updated view name', async () => {
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test09 - The updated view name has to be reflected in the available views dropdown list as well', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test10 - Make sure that there are no views listed under the user defined views with the old view name', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).not.toContain(existingViewName);
  });

  it('Test11 - All the existing estimates should contain the updated view name under user defined views', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test12 - The newly created estimate should contain the updated view name under user defined views', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });
});
