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
import { EstimateServiceUtil } from '../../../serviceHelper/estimate-service-helper.util';
import { EstimateCreationGlobals } from '../../../globals/estimate-creation-global';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsServiceUtil = new WBSServiceUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const estimateServiceUtil = new EstimateServiceUtil();

const jsonCommon = require('../../../common/testData/data.json');

let arr = [];

describe('Remove WBS attribution', () => {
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

  it('Test01 - The user should be able to delete the WBS by deselecting it from the Add Attribute dropdown list', async () => {
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(WBSGlobals.wbsName);
    expect(await addEstimateItemDialogPage.getAttributesCountFromHeader()).toEqual(0);
  });

  it('Test02 - Reselecting the WBS from the Add Attribute dropdown list should bring back the selected work breakdown info', async () => {
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(WBSGlobals.wbsName);
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    expect(await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0)).toBe(
      WBSGlobals.wbsName + ': > ' + WBSGlobals.childWorkBreakdowns[0]
    );
  });

  it('Test03 - The user should be able to delete the WBS by clicking the trash icon', async () => {
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    await addEstimateItemDialogPage.clickTrashIconWBSAttributeByIndex(0);
    expect(await addEstimateItemDialogPage.getAttributesCountFromHeader()).toEqual(0);
  });

  it('Test04 - Removing the WBS by clicking on the trash icon should not dissociate it from the takeoff item', async () => {
    await addEstimateItemDialogPage.clickAddButton();
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(WBSGlobals.childWorkBreakdowns[0]);
    await wbsServiceUtil.getMinorWorkBreakdownIdByCode(WBSGlobals.wbsName, WBSGlobals.workBreakdownCodeAndDes[0]);
    expect(
      await estimateServiceUtil.getWBSMinorIdsLinkedToTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 0)
    ).toContain(WBSGlobals.workBreakdownId);
  });
});
