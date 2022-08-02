import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Max length check takeoff item description', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Description field has to accept upto 300 characters', async () => {
    await addEstimateItemDialogPage.clearTakeoffItemDescriptionField(0);
    await addEstimateItemDialogPage.enterValueIntoTakeoffItemDescriptionField(0, generateUniqueName(300));
    expect(await addEstimateItemDialogPage.isTakeoffItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test02 - Description field must be no more than 300 characters long', async () => {
    await addEstimateItemDialogPage.editTakeoffItemDescription(0, generateUniqueName(350));
    expect(await addEstimateItemDialogPage.isTakeoffItemDescriptionFieldBorderBottomRed(0)).toBe(true);
  });

  it('Test03 - Verify the max length error string', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await addEstimateItemDialogPage.getTakeoffItemDescriptionErrorString(0)).toBe(
      jsonCommon.errorString.maxLength300char
    );
  });

  it('Test04 - Add button should be in the disabled state', async () => {
    expect(await addEstimateItemDialogPage.isAddButtonEnabled()).toBe(false);
  });

  it('Test05 - The user should be able to add an item to the takeoff pane from the middle pane when there is an error in the takeoff item description field', async () => {
    await addEstimateItemDialogPage.getSelectedMinorCodeFromLeftPane();
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(1);
    expect(await addEstimateItemDialogPage.getTakeoffItemCodeDesc(1)).toBe(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + AddEstimateItemDialogGlobals.itemSelectedViaDoubleClick
    );
  });

  it('Test06 - The max length error message which is already there in the takeoff item description field should not vanish when the user adds an item to the takeoff pane', async () => {
    expect(await addEstimateItemDialogPage.isTakeoffItemDescriptionFieldBorderBottomRed(0)).toBe(true);
  });

  it('Test07 - On clearing the 301st character max length error message has to disappear', async () => {
    await addEstimateItemDialogPage.doubleClickTakeoffItemDescriptionField(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    expect(await addEstimateItemDialogPage.isTakeoffItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it('Test08 - Ensure that the Add button is enabled once the user rectifies the max length error', async () => {
    expect(await addEstimateItemDialogPage.isAddButtonEnabled()).toBe(true);
  });
});
