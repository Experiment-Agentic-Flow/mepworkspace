import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { async } from 'q';
import { EstimateGridGlobals } from '../../../../globals/estimate-grid-globals';
import { AddEstimateItemDialogPage } from '../../../pages/add-item-to-estimate-dialog.page';
import { SystemLevelTablePage } from '../../../../systemLevelTable/pages/system-level-table.page';
import { GetOnlineWBSTypesFromUIUtil } from '../../../../wbsTable/util/get-online-wbs-type-from-ui-helper';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const getOnlineWBSTypesFromUIUtil = new GetOnlineWBSTypesFromUIUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonEstimateGridData = require('../../../testData/data.json');
const jsonGroupSortData = require('../../../testData/group-sort-data.json');
const jsonCommon = require('../../../../common/testData/data.json');

describe('Validate sort order, remove, rearrange sort group chips', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBS();
    await getOnlineWBSTypesFromUIUtil.getOnlineWBSTypesFromUI();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.clickAddGroupSort();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await estimateGridPage.selectAFieldToBeInsertedOrSortOn(
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5]
    );
  });

  afterAll(async () => {
    await browser.refresh();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to remove a Sort/Group chip by clicking on the chip remove button', async () => {
    await groupSortPage.deleteGroupOrSortChip(1);
    expect(await groupSortPage.getListOfGroupSortChips()).not.toContain(
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]
    );
  });

  it('Test02 - Removing Sort/Group chip should remove the corresponding Sort/Group row from the Manage Group/Sort Panel', async () => {
    await groupSortPage.getSortInfoFromRightPanel();
    expect(EstimateGridGlobals.sortInfo).not.toContain(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
  });

  it('Test03 - The items in the current view should be sorted/grouped again based on the existing order of the chips as soon as the user removes a Sort/Group chip', async () => {
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.itemsRegroupedAfterRemovingASortGroupChip
    );
  });

  // it('Test04 - The user should be able to rearrange the Sort/Group chips via drag and drop', async () => {
  //   await groupSortPage.dragAndDropSortChip(0, 1);
  //   await groupSortPage.generateMinorWBSTypeCodeFieldName(jsonCommon.sampleCLAndWBSes.wbses[0]);
  //   expect(await groupSortPage.getListOfGroupSortChips()).toEqual([
  //     jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5],
  //     EstimateGridGlobals.minorWBSTypeCodeFieldName
  //   ]);
  // });

  it('Test05 - If the user rearranges the Sort/Group chips, the items in the view should be sorted/grouped based on the current order of the chips', async () => {
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.itemsRegroupedAfterRearrangingSortGroupChip
    );
  });

  it('Test06 - Clicking on the sort descending icon should sort the items in the current view in the descending order based on the corresponding Group/Sort field', async () => {
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    await groupSortPage.clickSortDescending(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5]);
    await estimateGridPage.getEstimateItemsInfoLaborView();
    expect(
      await groupSortPage.dynamicSortMultiple(EstimateGridGlobals.laborItemsInfo, [
        '-' + jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5],
        EstimateGridGlobals.minorWBSTypeCodeFieldName
      ])
    ).toEqual(EstimateGridGlobals.laborItemsInfo);
  });

  it('Test07 - Clicking on the sort ascending icon should sort the items in the current view in the ascending order based on the corresponding Group/Sort field', async () => {
    await groupSortPage.getSortInfoFromRightPanel();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.getEstimateItemsInfoLaborView();
    expect(
      await groupSortPage.dynamicSortMultiple(EstimateGridGlobals.laborItemsInfo, EstimateGridGlobals.sortInfo)
    ).toEqual(EstimateGridGlobals.laborItemsInfo);
  });

  it('Test08 - The order of the Group/Sort chips should always match with the order in which they are displayed in the Manage Group/Sort panel', async () => {
    await groupSortPage.getSortInfoFromRightPanel();
    expect(EstimateGridGlobals.listOfSortGroupChips).toEqual(EstimateGridGlobals.sortInfo);
  });

  it('Test09 - The user should be able to remove all the existing Sort/Group chips in the current view', async () => {
    await groupSortPage.deleteAllGroupSortChips();
    expect((await groupSortPage.getListOfGroupSortChips()).length).toEqual(0);
  });

  it('Test10 - If the user removes all the existing Sort/Group chips in the current view, then the Manage Sort/Group panel should become empty', async () => {
    expect((await groupSortPage.getSortInfoFromRightPanel()).length).toEqual(0);
  });

  it('Test11 - As soon as the user removes all the existing Sort/Group chips, the items in the current view should be back to their takeoff order', async () => {
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.itemsInTheTakeoffOrderAfterRemovingGroupSortChips
    );
  });
});
