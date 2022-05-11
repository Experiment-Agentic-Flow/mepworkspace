import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { async } from 'q';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Duplicate Current View modal validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  afterAll(async () => {
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Duplicate current view modal should be displayed upon selecting duplicate view option', async () => {
    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    expect(await estimateGridPage.getManageViewModalTitle()).toBe(jsonEstimateGridData.viewPopupTitle.duplicateView);
  });

  it('Test02 - The default tab focus should be in the view name text input', async () => {
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - By default, view name text input field should contain current view name followed by "(Duplicate)"', async () => {
    expect(await estimateGridPage.getViewPopupInputText()).toBe(
      jsonEstimateGridData.availableViews.twineViews[0] + ' (Duplicate)'
    );
  });

  it('Test04 - By default, Save button should be in the enabled state', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(true);
  });

  it('Test05 - By default, Cancel button should be in the enabled state', async () => {
    expect(await estimateGridPage.isCancelButtonViewModalEnabled()).toBe(true);
  });

  it('Test06 - By default, View type combobox should be in the disabled state', async () => {
    expect(await estimateGridPage.isViewTypeComboboxViewPopupEnabled()).toBe(false);
  });

  it('Test07 - In the view type combobox, user defined views should be selected by default', async () => {
    expect(await estimateGridPage.getViewTypeComboboxSelectedValue()).toBe(
      jsonEstimateGridData.availableViews.viewCategories[0]
    );
  });

  it('Test08 - The duplicated view should be selected in the available views combobox upon clicking the save button in the Duplicate Current View modal', async () => {
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test09 - The duplicated view should be available under user defined views category', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test10 - In all the existing estimates, the duplicated view should be available under appropriate view category in the available views dropdown list', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test11 - The duplicated view should be seen in the future estimates as well', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });
});
