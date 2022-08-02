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

describe('Expand or Collapse group header row', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(1);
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
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[4]
    );
    await groupSortPage.deleteGroupOrSortChip(1);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.turnOnOrOffGroupByToggle(0);
  });

  afterAll(async () => {
    await browser.refresh();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to collapse any of the existing groups in an expanded state by clicking on the corresponding row header cell', async () => {
    await groupSortPage.expandCollapseGroupHeader(1);
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.estimateGridWhenAGroupHeaderIsCollapsed
    );
  });

  it('Test02 - The user should be able to collapse all the existing groups in the current view', async () => {
    await groupSortPage.expandCollapseGroupHeader(0);
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.estimateGridWhenAllGroupHeadersAreCollapsed
    );
  });

  it('Test03 - The user should be able to expand any of the existing groups in the collapsed state by clicking on the corresponding row header cell', async () => {
    await groupSortPage.expandCollapseGroupHeader(0);
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.estimateGridWhenAGroupHeaderIsCollapsed
    );
  });

  it('Test04 - The group should expand in the order in which it was collapsed', async () => {
    expect(await groupSortPage.isGroupHeaderRowCollapsed(1)).toBe(true);
  });
});
