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
import { AddEstimateItemDialogGlobals } from '../../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();

const jsonEstimateGridData = require('../../../testData/data.json');
const jsonGroupSortData = require('../../../testData/group-sort-data.json');
const jsonCommon = require('../../../../common/testData/data.json');

describe('Validate unassigned group', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await estimateGridPage.clickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane();
    await addEstimateItemDialogPage.selectContiguousItemsFromTheMiddlePane(
      0,
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(0);
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickWBSTypeDropDownFilterTextInput(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await addEstimateItemDialogPage.clickAddButton();
    await groupSortPage.clickManageGroupSort();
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

  it('Test01 - If the items in the current view don\'t belong to the selected Sort/Group field, then those items should be grouped under a group called "unassigned"', async () => {
    expect(await estimateGridPage.getListOfItemDescriptionTextAndItsColor()).toEqual(
      jsonGroupSortData.unassignedGroup
    );
  });
});
