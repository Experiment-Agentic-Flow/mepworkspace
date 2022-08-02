import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { GroupSortPage } from '../../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../testData/data.json');

const arr = jsonEstimateGridData.defaultColumns.allDetailsView;

describe('Verify Manage Current View Save option', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView();
    await estimateGridPage.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[5],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await estimateGridPage.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.laborFields[1]);
    await estimateGridPage.clickApplyButtonInsertColumnModal();
  });

  afterEach(async () => {
    await estimateGridPage.setAViewAsDefaultView(EstimateGridGlobals.viewName);
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  it('Test01 - The user should be allowed to save the view by clicking on the save button after inserting a column into the view layout', async () => {
    await estimateGridPage.clickSaveOptionFromManageViews();
    await arr.splice(6, 0, jsonEstimateGridData.costTypesAndWBSFields.laborFields[1].toString());
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it('Test02 - The user should be allowed to save the view by clicking on the save button after removing a column from the view layout', async () => {
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[1],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[3]
    );
    await estimateGridPage.clickSaveOptionFromManageViews();
    await arr.splice(1, 1);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it('Test03 - Changes made to the layout of a particular view should reflect in all the existing estimates', async () => {
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it('Test04 - Changes made to the layout of a particular view should reflect in the future estimates as well', async () => {
    await createEstimateUtil.createNewEstimate();
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });
});
