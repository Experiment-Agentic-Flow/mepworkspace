import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { WBSServiceUtil } from '../../../serviceHelper/wbs-service-helper.util';
import { WBSGlobals } from '../../../globals/wbs-global';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { browser, protractor } from 'protractor';
import { EstimateServiceUtil } from '../../../serviceHelper/estimate-service-helper.util';
import { EstimateCreationGlobals } from '../../../globals/estimate-creation-global';
import { async } from 'q';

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

describe('Add WBS attribute for the selected item', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 2, 1);
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(1);
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(0);
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(WBSGlobals.wbsName);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - For a 3 Level WBS, Each work breakdown listed in the level 1 dropdown should be fully defined upto its least node', async () => {
    arr = await wbsServiceUtil.getWorkBreakDownsThatHaveAtLeastOneChildUnderIt(WBSGlobals.wbsName, 3, 1);
    await arr.splice(0, 0, jsonItems.wbsTypeDropdown.reset);
    expect(await addEstimateItemDialogPage.getWBSTypeDropDownListItems(WBSGlobals.wbsName)).toEqual(arr);
  });

  it('Test02 - As soon as the user makes the first level work breakdown selection, the breadcrumb should be created', async () => {
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
    expect(await addEstimateItemDialogPage.getSelectedWorkBreakdownChoiceFromBreadcrumb(0)).toBe(arr[1]);
  });

  it('Test03 - If the user picks a level, then the next level of applicable work breakdown choices should be made available until the user reaches the lower most level', async () => {
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(
      AddEstimateItemDialogGlobals.attributeBreadCrumb
    );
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

  it('Test04 - As the user continues to make selections associated with each levels associated with the WBS table, the breadcrumb should be updated to show the choice', async () => {
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
    expect(await addEstimateItemDialogPage.getSelectedWorkBreakdownChoiceFromBreadcrumb(1)).toBe(
      '> ' + WBSGlobals.childWorkBreakdowns[1]
    );
  });

  it('Test05 - For a 3 Level WBS, Work breakdown suggestions listed in the level 3 dropdown list should be the children of the selected level 2 choice', async () => {
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(
      AddEstimateItemDialogGlobals.attributeBreadCrumb
    );
    await wbsServiceUtil.getChildWorkBreakdownsThatBelongToAParentWorkBreakdownCode(
      WBSGlobals.wbsName,
      2,
      WBSGlobals.workBreakdownCodeAndDes[1]
    );
    await WBSGlobals.childWorkBreakdowns.splice(0, 0, jsonItems.wbsTypeDropdown.reset);
    expect(await addEstimateItemDialogPage.getWBSTypeDropDownListItems(WBSGlobals.wbsName)).toEqual(
      WBSGlobals.childWorkBreakdowns
    );
  });

  it('Test06 - When the user selects a work breakdown choice from the lowest level dropdown the cursor focus has to remain in the dropdown', async () => {
    await addEstimateItemDialogPage.selectAWorkBreakdownSuggestionFromWBSTypeDropdown(1);
    expect(await addEstimateItemDialogPage.isWBSTypeDropdownTextInputBorderBottomBlue(0)).toBe(true);
  });

  it('Test07 - The WBS attributes that are not applicable for the selected takeoff item should be left blank/unassigned but still continue to show', async () => {
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(1);
    expect(await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0)).toBe(WBSGlobals.wbsName);
  });

  it('Test08 - As the user moves through the items in takeoff pane, the user should be able to view the applicable attributes for that item', async () => {
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(0);
    expect(await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0)).toBe(
      WBSGlobals.wbsName + ': > ' + WBSGlobals.childWorkBreakdowns[1]
    );
  });

  it('Test09 - The WBS attribute once added to the add attributes section of an estimate should never vanish until the user removes it', async () => {
    await addEstimateItemDialogPage.clickAddButton();
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(WBSGlobals.childWorkBreakdowns[1]);
    await wbsServiceUtil.getMinorWorkBreakdownIdByCode(WBSGlobals.wbsName, WBSGlobals.workBreakdownCodeAndDes[0]);
    expect(
      await estimateServiceUtil.getWBSMinorIdsLinkedToTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 0)
    ).toContain(WBSGlobals.workBreakdownId);
  });

  it('Test10 - The WBS attribute added to a takeoff item should not be applicable for other items in the takeoff pane unless the user selects the same WBS attribute for all the items', async () => {
    await wbsServiceUtil.getMinorWBSTypeCodeByHeaderName(WBSGlobals.wbsName);
    expect(await estimateServiceUtil.getWBSesAttributedToTheTakeoffRecordByIndex(EstimateCreationGlobals.estimateName, 1)).not.toContain(WBSGlobals.minorWBSTypeCode);
  });
});
