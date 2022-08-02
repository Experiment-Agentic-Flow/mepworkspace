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
const jsonItems = require('../../../itemsPage/testData/data.json');

let arr = [];
let minorIdLinkedToOriginalTakeoffRecord: string;

describe('Duplicate takeoff item', () => {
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
    minorIdLinkedToOriginalTakeoffRecord = await wbsServiceUtil.getMinorWorkBreakdownIdByCode(WBSGlobals.wbsName, WBSGlobals.workBreakdownCodeAndDes[0]);
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
    await addEstimateItemDialogPage.duplicateATakeoffItem(0, 1);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - If the user duplicates the takeoff item, then the WBS attributes added for the original one should be seen for the duplicate items as well', async () => {
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(1);
    expect(await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0)).toBe(
      WBSGlobals.wbsName + ': > ' + WBSGlobals.childWorkBreakdowns[0]
    );
  });

  it('Test02 - If the user makes a mistake, he should be able to go any level up by clicking the appropriate breadcrumb', async () => {
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    await addEstimateItemDialogPage.clickSelectedWorkBreakdownChoiceBreadCrumb(0);
    await arr.splice(0, 0, jsonItems.wbsTypeDropdown.reset);
    expect(await addEstimateItemDialogPage.getWBSTypeDropDownListItems(WBSGlobals.wbsName)).toEqual(arr);
  });

  it('Test03 - The user should be able to select a different choice after clicking the appropriate breadcrumb', async () => {
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(2);
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(arr[2]);
    await wbsServiceUtil.getChildWorkBreakdownsThatBelongToAParentWorkBreakdownCode(
      WBSGlobals.wbsName,
      1,
      WBSGlobals.workBreakdownCodeAndDes[0]
    );
    await WBSGlobals.childWorkBreakdowns.splice(0, 0, jsonItems.wbsTypeDropdown.reset);
    expect(await addEstimateItemDialogPage.getWBSTypeDropDownListItems(WBSGlobals.wbsName)).toEqual(
      WBSGlobals.childWorkBreakdowns
    );
  });

  it('Test04 - The duplicated takeoff item\'s WBS attribution can be changed by the user', async () => {
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
    await addEstimateItemDialogPage.clickAddButton();
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(WBSGlobals.childWorkBreakdowns[1]);
    await wbsServiceUtil.getMinorWorkBreakdownIdByCode(WBSGlobals.wbsName, WBSGlobals.workBreakdownCodeAndDes[0]);
    expect(
      await estimateServiceUtil.getWBSMinorIdsLinkedToTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 1)
    ).toContain(WBSGlobals.workBreakdownId);
  });

  it('Test05 - Changing the duplicated takeoff item\'s WBS attribution should not have any impact on the original item', async () => {
    expect(
      await estimateServiceUtil.getWBSMinorIdsLinkedToTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 0)
    ).toContain(minorIdLinkedToOriginalTakeoffRecord);
  });
  
});
