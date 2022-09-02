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
import { async } from 'q';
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
let minorIdLinkedToOriginalTakeoffRecord: string;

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
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(WBSGlobals.childWorkBreakdowns[0]);
    minorIdLinkedToOriginalTakeoffRecord = await wbsServiceUtil.getMinorWorkBreakdownIdByCode(
      WBSGlobals.wbsName,
      WBSGlobals.workBreakdownCodeAndDes[0]
    );
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
    await addEstimateItemDialogPage.duplicateATakeoffItem(0, 1);
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(1);
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to unassign/reset the WBS attribution by selecting the unassigned option from the WBS type dropdown', async () => {
    await addEstimateItemDialogPage.clickWBSTypeDropDownFilterTextInput(WBSGlobals.wbsName);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    expect(await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0)).toBe(WBSGlobals.wbsName);
  });

  it('Test02 - Clearing the WBS type dropdown text should not unassign/reset the WBS attribution', async () => {
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(0);
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    await addEstimateItemDialogPage.clearWBSTypeDropDownFilterTextInput(WBSGlobals.wbsName);
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    expect(await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0)).toBe(
      WBSGlobals.wbsName + ': > ' + WBSGlobals.childWorkBreakdowns[0]
    );
  });

  it('Test03 - If the takeoff item is attributed to a WBS only at the estimate level but not at the cost library level, then selecting the unassigned option from the WBS type dropdown should dissociate it from the takeoff item', async () => {
    await addEstimateItemDialogPage.clickAddButton();
    await wbsServiceUtil.getMinorWBSTypeCodeByHeaderName(WBSGlobals.wbsName);
    expect(
      await estimateServiceUtil.getWBSesAttributedToTheTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 1)
    ).not.toContain(WBSGlobals.minorWBSTypeCode);
  });

  it('Test04 - Ensure that the WBS attribution made for the item is not removed by clearing the WBS type dropdown text', async () => {
    expect(
      await estimateServiceUtil.getWBSMinorIdsLinkedToTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 0)
    ).toContain(minorIdLinkedToOriginalTakeoffRecord);
  });
});
