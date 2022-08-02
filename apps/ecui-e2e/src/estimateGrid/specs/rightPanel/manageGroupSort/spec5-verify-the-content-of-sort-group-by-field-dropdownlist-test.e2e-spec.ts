import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { GroupSortPage } from '../../../pages/group-sort.page';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { GetOnlineWBSTypesFromUIUtil } from '../../../../wbsTable/util/get-online-wbs-type-from-ui-helper';
import { AddEstimateItemDialogGlobals } from '../../../../globals/add-estimate-item-dialog-global';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { WBSGlobals } from '../../../../globals/wbs-global';
import { DeleteAllLibrariesUtil } from '../../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewWBSUtil } from '../../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { SystemLevelTablePage } from '../../../../systemLevelTable/pages/system-level-table.page';
import { NavigateToAnyOfTheSLTUtil } from '../../../../systemLevelTable/utils/navigation-helper.util';
import { GetCCAndItsTypeUtil } from '../../../../costTypeTable/util/get-list-of-cost-category-along-with-its-type-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { WBSItemsPage } from '../../../../wbsTable/pages/wbs-items.page';
import { NavigateToAnEstimateUtil } from '../../../../estimateLandingPage/utils/navigation-helper.util';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const groupSortPage = new GroupSortPage();
const getOnlineWBSTypesFromUIUtil = new GetOnlineWBSTypesFromUIUtil();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const getCCAndItsTypeUtil = new GetCCAndItsTypeUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const wbsItemsPage = new WBSItemsPage();

const jsonEstimateGridData = require('../../../testData/data.json');

describe('Verify the content of select field to sort on dropdown list', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createRequiredNoOfWBSesAndEnableTableSharing(2, 3);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(3);
    await getOnlineWBSTypesFromUIUtil.getOnlineWBSTypesFromUI();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await getCCAndItsTypeUtil.getListOfCCAndItsType();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS();
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
    await getOnlineWBSTypesFromUIUtil.getEstimateWBSTypesFromUI();
    await getOnlineWBSTypesFromUIUtil.constructAListOfOnlineSystemWBSesAndEstimateWBSes();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
    await groupSortPage.clickManageGroupSort();
    await groupSortPage.clickAddGroupSort();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Verify the flat list of fields that are displayed at the top of the sort/group by dropdown list', async () => {
    expect(await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields()).toEqual(
      jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields
    );
  });

  it('Test02 - WBS section should contain the list of online WBS type code and name fields sorted in ascending order', async () => {
    await estimateGridPage.expandAllWBSAndCostTypesSectionHeaders();
    expect(
      await estimateGridPage.getFieldsListedUnderWBSCostTypeHeader(
        jsonEstimateGridData.costTypesAndWBSFields.wbsFieldsHeaderText
      )
    ).toEqual(AddEstimateItemDialogGlobals.onlineSystemWBSesPlusEstimateWBSesListAndWbsTypes);
  });

  it('Test03 - Make sure that the appropriate fields are displayed under each cost type section', async () => {
    expect(await estimateGridPage.isAppropriateFieldsDisplayedUnderEachCostType()).toBe(true);
  });

  it('Test04 - In the select field drop-down list, the already selected group/sort field should be disabled', async () => {
    expect(
      await groupSortPage.isSelectedSortFieldDisabledInTheFieldDropdown(
        jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]
      )
    ).toBe(true);
  });
});
