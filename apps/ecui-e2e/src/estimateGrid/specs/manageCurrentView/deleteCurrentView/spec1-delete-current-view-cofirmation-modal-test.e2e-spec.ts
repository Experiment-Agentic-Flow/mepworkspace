import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { DeleteAllUserDefinedViewsUtil } from '../../../utils/delete-all-user-defined-views-helper.util';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Confirm Delete Current View modal validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.saveCurrentViewAs();
  });

  afterAll(async () => {
    await estimateGridPage.clickViewModalCancelButton();
    await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking the delete view from Manage Current View option should display the confirmation modal', async () => {
    await estimateGridPage.clickDeleteViewOptionFromManageViews();
    expect(await estimateGridPage.isManageViewModalDisplayed()).toBe(true);
  });

  it('Test02 - Verify the title of Confirm Delete current view dialog box', async () => {
    expect(await estimateGridPage.getManageViewModalTitle()).toBe(jsonEstimateGridData.viewPopupTitle.deleteView);
  });

  it('Test03 - Verify the description of Confirm Delete Current View dialog box', async () => {
    expect(await estimateGridPage.getConfirmDeleteCurrentViewDialogDescription()).toBe(
      jsonEstimateGridData.viewPopupDescription.confirmDeleteCurrentViewDescription1 + ' "' +
        EstimateGridGlobals.viewName + '"' +
        jsonEstimateGridData.viewPopupDescription.confirmDeleteCurrentViewDescription2
    );
  });

  it('Test04 - Verify the type delete text input label on the Confirm Delete Current View dialog box', async () => {
    expect(await estimateGridPage.getTypeDeleteTextInputLabel()).toBe(
      jsonEstimateGridData.confirmDeleteCurrentView.typeDeleteLabel
    );
  });

  it('Test05 - The default cursor focus should be in the type delete text input field', async () => {
    expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test06 - Ok button on the Confirm Delete Current View dialog box should be in the disabled state by default', async () => {
    expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
  });

  it('Test07 - By default, Cancel button should be in the enabled state', async () => {
    expect(await estimateGridPage.isCancelButtonViewModalEnabled()).toBe(true);
  });
});
