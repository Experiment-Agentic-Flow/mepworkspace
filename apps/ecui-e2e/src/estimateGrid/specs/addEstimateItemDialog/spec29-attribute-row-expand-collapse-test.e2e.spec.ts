import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { WBSServiceUtil } from '../../../serviceHelper/wbs-service-helper.util';
import { WBSGlobals } from '../../../globals/wbs-global';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { browser, protractor } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsServiceUtil = new WBSServiceUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();

const jsonCommon = require('../../../common/testData/data.json');

let arr = [];

describe('Attribute row expand/collapse', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 2, 1);
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(0);
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(WBSGlobals.wbsName);
    arr = await wbsServiceUtil.getWorkBreakDownsThatHaveAtLeastOneChildUnderIt(WBSGlobals.wbsName, 2, 1);
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(arr[0]);
    await wbsServiceUtil.getChildWorkBreakdownsThatBelongToAParentWorkBreakdownCode(
      WBSGlobals.wbsName,
      1,
      WBSGlobals.workBreakdownCodeAndDes[0]
    );
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to collapse the WBS by clicking on the expand/collapse icon', async () => {
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    expect(await addEstimateItemDialogPage.isNewlyAddedWBSAttributeRowExpanded()).toBe(false);
  });

  it('Test02 - The blue breadcrumb all together should be lost in the collapsed state', async () => {
    expect(await addEstimateItemDialogPage.isBreadCrumbDisplayed(0)).toBe(false);
  });

  it('Test03 - Only the lowest level work breakdown choice should be seen in the collapsed state', async () => {
    expect(await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0)).toBe(
      WBSGlobals.wbsName + ': > ' + WBSGlobals.childWorkBreakdowns[0]
    );
  });

  it('Test04 - The user should be able to expand the WBS by clicking on the WBS row', async () => {
    await addEstimateItemDialogPage.clickWBSAttributeRowByIndex(0);
    expect(await addEstimateItemDialogPage.isNewlyAddedWBSAttributeRowExpanded()).toBe(true);
  });
});
