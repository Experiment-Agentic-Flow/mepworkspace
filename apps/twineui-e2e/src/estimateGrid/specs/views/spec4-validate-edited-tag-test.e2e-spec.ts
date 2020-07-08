import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { async } from 'q';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe('Validate Edited tag appended to the view name', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(jsonCommon.sampleCLAndWBSes.costLibrary);
    await estimateGridPage.clickExpandCollapseIconWBSPane(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectAllItemFromTheMiddlePaneAndClickAddButton();
  });

  afterEach(async () => {
    await estimateGridPage.saveAsOnlyIfCurrentViewIsAllDetailsView();
    await estimateGridPage.clickSaveOptionFromManageViews();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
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
    await estimateGridPage.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await estimateGridPage.clickApplyButtonInsertColumnModal(); 
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test06 - Edited tag should get appended to the view name when the user changes the sort order from ascending to descending', async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.clickSortDescendingIcon(1);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test07 - Edited tag should get appended to the view name when the user changes the sort order from descending to ascending', async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.clickSortAscendingIcon(1);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test08 - Edited tag should get appended to the view name when the user changes the turns on the group by toggle', async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

  it('Test09 - Edited tag should get appended to the view name when the user changes the turns off the group by toggle', async () => {
    await estimateGridPage.clickManageGroupSort();
    await estimateGridPage.turnOnOrOffGroupByToggle(0);
    expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(EstimateGridGlobals.viewName + ' ' + jsonEstimateGridData.availableViews.editedTag);
  });

});
