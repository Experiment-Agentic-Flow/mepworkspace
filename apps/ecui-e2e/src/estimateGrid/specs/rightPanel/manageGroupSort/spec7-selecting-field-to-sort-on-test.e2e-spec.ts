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

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonEstimateGridData = require('../../../testData/data.json');
const jsonGroupSortData = require('../../../testData/group-sort-data.json');
const jsonCommon = require('../../../../common/testData/data.json');

describe('Select field to sort on validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(2);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAllItemFromTheMiddlePaneAndAddItemsToTheEstGrid();
    await groupSortPage.deleteAllGroupSortChips();
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.clickAddGroupSort();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
  });

  afterAll(async () => {
    await browser.refresh();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to select a field to sort on from the select field drop-down list', async () => {
    await estimateGridPage.selectAFieldToBeInsertedOrSortOn(
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5]
    );
    expect((await groupSortPage.getSelectedGroupSortLabelsFromRightPanel())[0]).toEqual(
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5]
    );
  });

  it('Test02 - New chip with the name of the selected field should be displayed right above the estimate grid', async () => {
    expect((await groupSortPage.getListOfGroupSortChips())[0]).toEqual(
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5]
    );
  });

  it('Test03 - By default, the items in the current view should be grouped together based on the selected field', async () => {
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.itemsGroupedBasedOnSelectedNonNumericField
    );
  });

  it('Test04 - Turning off the Group By toggle should remove the corresponding group header rows from the current view', async () => {
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.itemsSortedBasedOnTheSelectedNonNumericField
    );
  });

  it('Test05 - If the selected field is not a numeric field, then the items in the current view should be sorted based on the selected field from A->Z by default', async () => {
    await estimateGridPage.getEstimateItemsInfoAllDetailsView();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.CONTROL, protractor.Key.HOME));
    expect(
      await groupSortPage.dynamicSortMultiple(EstimateGridGlobals.allDetailsItemsInfo, [
        jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5]
      ])
    ).toEqual(EstimateGridGlobals.allDetailsItemsInfo);
  });

  it('Test06 - The items that belong to the selected Sort/Group field should be grouped together when the user turns on the corresponding Group By toggle', async () => {
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.itemsGroupedBasedOnSelectedNonNumericField
    );
  });

  it('Test07 - Nested group can exist in a view', async () => {
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.clickAddGroupSort();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await estimateGridPage.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.laborFields[4]);
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(jsonGroupSortData.nestedGroup);
  });

  it('Test08 - The Group/sort chips displayed right above the estimate grid should always be in the order in which they were added unless the user rearranges them', async () => {
    expect(await groupSortPage.getListOfGroupSortChips()).toEqual([
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[5],
      jsonEstimateGridData.costTypesAndWBSFields.laborFields[4]
    ]);
  });
});
