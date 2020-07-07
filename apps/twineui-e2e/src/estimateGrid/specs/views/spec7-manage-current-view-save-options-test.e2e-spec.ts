import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { browser } from 'protractor';
import { async } from 'q';
import { NavigateToAnEstimateUtil } from '../../../estimateLandingPage/utils/navigation-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const naviageToAnEstimateUtil = new NavigateToAnEstimateUtil();

const jsonEstimateGridData = require('../../testData/data.json');

let arr = jsonEstimateGridData.defaultColumns.allDetailsView;

describe('Verify Manage Current View Save option', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createMultipleEstimates(2);
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView();
    await estimateGridPage.selectContextMenuOption(jsonEstimateGridData.defaultColumns.allDetailsView[5], jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]);
    await estimateGridPage.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.laborFields[1]);
    await estimateGridPage.clickApplyButtonInsertColumnModal();
  });

  afterEach(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  it('Test01 - Verify manage current view options displayed for a twine view which has edited tag appended to it', async () => {
      await estimateGridPage.clickSaveOptionFromManageViews();
      await arr.splice(6, 0, jsonEstimateGridData.costTypesAndWBSFields.laborFields[1].toString());
      expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it('Test02 - Verify the remove column validation', async () => {
    await naviageToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectAnUserDefinedView(EstimateGridGlobals.viewName);
    await estimateGridPage.selectContextMenuOption(jsonEstimateGridData.defaultColumns.allDetailsView[1], jsonEstimateGridData.contextMenu.whenMoreThan1Column[3]);
    await estimateGridPage.clickSaveOptionFromManageViews();
  });

  it("Test02 - Verify that the items added in the previous session should be saved", async () => {
    await naviageToAnEstimateUtil.navigateToAnEstimate(1);
    await estimateGridPage.selectAnUserDefinedView(EstimateGridGlobals.viewName);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

  it("Test03 - Verify the changes are shown in newly created estimate", async () => {
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectAnUserDefinedView(EstimateGridGlobals.viewName);
    expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
  });

});
