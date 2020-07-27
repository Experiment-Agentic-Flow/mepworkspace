import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

let arr: string[];
let originalView: string;

describe('Save Current View As modal validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);

    await estimateGridPage.clickDuplicateViewOptionFromManageViews();
    await estimateGridPage.editViewName();
    originalView = await EstimateGridGlobals.viewName
    await estimateGridPage.clickViewPopupOkButton();

    await estimateGridPage.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[1],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[2]
    );
  });

  afterAll(async () => {
    await estimateGridPage.clickCancelButtonConfirmSaveModal();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Save current view as modal should be displayed upon selecting duplicate view option', async () => {
    await estimateGridPage.clickSaveAs();
    expect(await estimateGridPage.getManageViewModalTitle()).toBe(jsonEstimateGridData.viewPopupTitle.saveAs);
  });

  it('Test02 - The default tab focus should be in the view name text input', async () => {
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test03 - By default, view name text input field should contain the name of the current view in which the user is in', async () => {
    expect(await estimateGridPage.getViewPopupInputText()).toBe(EstimateGridGlobals.viewName);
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
    expect(await estimateGridPage.getViewTypeComboboxSelectedValue()).toBe(jsonEstimateGridData.availableViews.viewCategories[0])
  });

  it('Test08 - The new view should be the selected view upon clicking the save button', async () => {
    await estimateGridPage.editViewName();
    await estimateGridPage.clickViewPopupOkButton();
    expect(await estimateGridPage.getAvailableViewsComboboxSelectedValue()).toBe(EstimateGridGlobals.viewName);
  });

  it('Test09 - The new view should be the updated version of the view from which the changes are made', async () => {
    arr = await jsonEstimateGridData.defaultColumns.allDetailsView.slice(0);
    await arr.splice(1, 1);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it('Test10 - Clicking on the save button should the save the current view as a new view under user defined views', async () => {
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test11 - All the existing estimates should contain the newly created view under user defined views', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test12 - The newly created estimate should contain the newly created view under user defined views', async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
  });

  it('Test13 - The changes made in the new view should not affect the existing view from which the current was derived', async () => {
    await estimateGridPage.selectAnUserDefinedView(originalView);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.allDetailsView);
  });
  
});
