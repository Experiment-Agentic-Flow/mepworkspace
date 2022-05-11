import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');

let listOfTakeoffItemsBeforeCreatingDuplicates: string[];
let listOfTakeoffItemsLengthBeforeCreatingDuplicates: number;

describe('Duplicate takeoff item modal - cancel and create button validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getSelectedMinorCodeFromLeftPane();
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(1);
    listOfTakeoffItemsBeforeCreatingDuplicates = await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane();
    listOfTakeoffItemsLengthBeforeCreatingDuplicates = await AddEstimateItemDialogGlobals.listOfItemsInTheTakeoffPane.length;
    await addEstimateItemDialogPage.clickDuplicateIconByTakeoffItemIndex(0);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButtonTakeoffItemDuplicateModal();
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on the cancel button should not create duplicates of the corresponding item', async () => {
    await addEstimateItemDialogPage.clickCancelButtonTakeoffItemDuplicateModal();
    expect((await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane()).length).toEqual(2);
  });

  it('Test02 - Takeoff item header count should not be incremented when the user clicks the cancel button', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(2);
  });

  it('Test03 - Depending on the number entered in the spinner control, the corresponding item should be dropped that many times in the take off pane when the user clicks the duplicate button.', async () => {
    await addEstimateItemDialogPage.clickDuplicateIconByTakeoffItemIndex(0);
    await addEstimateItemDialogPage.incrementDuplicateTakeoffItemCountFrom1To10();
    await addEstimateItemDialogPage.clickDuplicateButtonTakeoffItemDuplicateModal();
    expect(await (await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane()).length).toEqual(12);
  });

  it('Test04 - Takeoff item header count should be incremented based on the number of duplicates created', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(12);
  });

  it('Test05 - Duplicated takeoff items should be added to the bottom of the takeoff pane', async () => {
    expect(await addEstimateItemDialogPage.isDuplicatedTakeoffItemsAddedToTheBottomOfTheTakeoffPane(listOfTakeoffItemsLengthBeforeCreatingDuplicates, listOfTakeoffItemsBeforeCreatingDuplicates[0])).toBe(true);
  });

});