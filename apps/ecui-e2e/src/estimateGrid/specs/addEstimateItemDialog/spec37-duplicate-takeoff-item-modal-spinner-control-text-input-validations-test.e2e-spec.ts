import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonAddEstimateItemDialogData = require('../../testData/add-estimate-item-dialog-data.json');

describe('Duplicate takeoff item modal - spinner control text input validations', () => {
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
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.clickDuplicateIconByTakeoffItemIndex(0);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButtonTakeoffItemDuplicateModal();
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Spinner control should have 1 as its default value', async () => {
    expect(await addEstimateItemDialogPage.getCountFromDuplicateTakeoffItemSpinnerControl()).toEqual(1);
  });

  it('Test02 - Duplicate item spinner control should be inline editable', async () => {
    await addEstimateItemDialogPage.editDuplicateTakeoffItemSpinnerControlValue(5);
    expect(await AddEstimateItemDialogGlobals.countFromDuplicateTakeoffItemSpinnerControl).toEqual(5);
  });

  it('Test03 - If the user enters a value which is greater than 10 into the spinner control text input area, then \"This field must be a number from 1 to 10\" error string should be displayed on focus out', async () => {
    await addEstimateItemDialogPage.editDuplicateTakeoffItemSpinnerControlValue(11);
    expect(await addEstimateItemDialogPage.getDuplicateTakeoffItemSpinnerControlErrorString()).toEqual(jsonAddEstimateItemDialogData.errorString.duplicateTakeoffItemSpinnerControlTextInput);
  });

  it('Test04 - Duplicate button should get enabled once the user rectifies the maximum limit reached error', async () => {
    await addEstimateItemDialogPage.clickMinusSpinner();
    expect(await addEstimateItemDialogPage.isDuplicateButtonDuplicateTakeoffItemModalEnabled()).toBe(true);
  });

  it('Test05 - Spinner control text input area should accept only upto two digits', async () => {
    await addEstimateItemDialogPage.editDuplicateTakeoffItemSpinnerControlValue(101);
    expect(await AddEstimateItemDialogGlobals.countFromDuplicateTakeoffItemSpinnerControl).toEqual(10);
  });

  it('Test06 - No error message should be displayed when the user clears the existing spinner control value', async () => {
    await addEstimateItemDialogPage.clearDuplicateTakeoffItemSpinnerControlTextInputValue();
    expect(await addEstimateItemDialogPage.isDuplicateTakeoffItemSpinnerControlTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test07 - Tabbing out of the spinner control text input area after clearing the existing value should fill the spinner control back with its default value', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await addEstimateItemDialogPage.getCountFromDuplicateTakeoffItemSpinnerControl()).toEqual(1);
  });

  it('Test08 - Clicking into the duplicate item spinner control text input area should change to display its edit status', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await addEstimateItemDialogPage.clickIntoDuplicateTakeoffItemSpinnerControlTextInputArea();
    expect(await addEstimateItemDialogPage.isDuplicateTakeoffItemSpinnerControlTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test09 - No error message should be displayed when the user enters 0 into the spinner control text input area', async () => {
    await browser.driver.switchTo().activeElement().sendKeys(0);
    expect(await addEstimateItemDialogPage.isDuplicateTakeoffItemSpinnerControlTextInputFieldBorderBottomBlue()).toBe(true);
  });  

});