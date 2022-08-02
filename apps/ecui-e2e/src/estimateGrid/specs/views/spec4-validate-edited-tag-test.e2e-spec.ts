import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { async } from 'q';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { GroupSortPage } from '../../pages/group-sort.page';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const groupSortPage = new GroupSortPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe('Validate Edited tag appended to the view name', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
  });

  afterEach(async () => {
    await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView();
    await estimateGridPage.clickSaveOptionFromManageViews();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Edited tag should not get appended to the view name upon adding items to the estimate grid', async () => {
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(jsonEstimateGridData.availableViews.twineViews[0]);
  });

  it('Test02 - Edited tag should get appended to the view name when the user hides a column', async () => {
    await estimateGridPage.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[1],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[2]
    );
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(
        jsonEstimateGridData.availableViews.twineViews[0] + ' ' + jsonEstimateGridData.availableViews.editedTag
    );
  });

  it('Test03 - Edited tag should get appended to the view name when the user unhides a column', async () => {
    await estimateGridPage.clickVisualCueUnhide();
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test04 - Edited tag should get appended to the view name when the user removes a column', async () => {
    await estimateGridPage.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[1],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[3]
    );
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test05 - Edited tag should get appended to the view name when the user inserts a column', async () => {
    await estimateGridPage.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await estimateGridPage.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await estimateGridPage.clickApplyButtonInsertColumnModal(); 
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test06 - Edited tag should get appended to the view name when the user changes the sort order from ascending to descending', async () => {
    await groupSortPage.getSortInfoFromRightPanel();
    await groupSortPage.clickSortDescending(EstimateGridGlobals.sortInfo[1]);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test07 - Edited tag should get appended to the view name when the user changes the sort order from descending to ascending', async () => {
    await groupSortPage.clickSortAscending(EstimateGridGlobals.sortInfo[1]);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test08 - Edited tag should get appended to the view name when the user turns on any of the existing group by toggle', async () => {
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test09 - Edited tag should get appended to the view name when the user turns off any of the existing group by toggle', async () => {
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

});
