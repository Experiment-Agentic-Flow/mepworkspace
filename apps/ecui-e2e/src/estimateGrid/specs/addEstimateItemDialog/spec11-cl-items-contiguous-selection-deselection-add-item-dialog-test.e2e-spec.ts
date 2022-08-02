import { async } from 'q';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser, protractor } from 'protractor';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Contiguous selection of CL items from the middle pane', () => {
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
  });

  afterEach(async () => {
    await addEstimateItemDialogPage.removeAllItemsFromTheTakeoffPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to select contiguous items from the middle pane using SHIFT + Click', async () => {
    await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane();
    await addEstimateItemDialogPage.selectContiguousItemsFromTheMiddlePane(
      1,
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    expect(
      await addEstimateItemDialogPage.isGivenListOfCLItemsSelected(
        1,
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
      )
    ).toBe(true);
  });

  it('Test02 - Other than the selected items the rest should be in the deselected state', async () => {
    expect(await addEstimateItemDialogPage.isItemSelectedInTheMiddlePane(0)).toBe(false);
  });

  it('Test03 - The user should be able to deselect a selected CL item using CTRL + Click', async () => {
    await addEstimateItemDialogPage.holdCtrlKeyAndClickAnItemInTheMiddlePane(
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    expect(
      await addEstimateItemDialogPage.isItemSelectedInTheMiddlePane(
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
      )
    ).toBe(false);
  });

  it('Test04 - The user should able to drag and drop selected CL items from the middle pane into takeoff items', async () => {
    await addEstimateItemDialogPage.dragAndDropSelectedItemsIntoTakeoffPane();
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });

  it('Test05 - Clicking away from the middle pane should deselect the selected CL items', async () => {
    await addEstimateItemDialogPage.clickOnTakeoffPaneHeader();
    expect(await addEstimateItemDialogPage.isAllTheItemsInTheMiddlePaneDeselected()).toBe(true);
  });

  it('Test06 - When none of the CL items has the tab focus SHIFT + Click on a CL item should select contiguous CL items starting from the first', async () => {
    await addEstimateItemDialogPage.holdShiftKeyAndClickAnItemInTheMiddlePane(
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    expect(
      await addEstimateItemDialogPage.isGivenListOfCLItemsSelected(
        0,
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
      )
    ).toBe(true);
  });

  it('Test07 - Pressing the enter key after making contiguous selection of CL items should add the selected ones to takeoff items pane', async () => {
    await addEstimateItemDialogPage.getListOfItemsInTheSelectedStateFromTheMiddlePane();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });

  it('Test08 - The user should be able to deselect the selected CL items using SHIFT + Click', async () => {
    await addEstimateItemDialogPage.holdShiftKeyAndClickAnItemInTheMiddlePane(
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 4
    );
    expect(
      await addEstimateItemDialogPage.isGivenListOfCLItemsDeselected(
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 3,
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
      )
    ).toBe(true);
  });

  it('Test09 - Other than the ones which were deselected using SHIFT + Click, the rest should be in the selected state', async () => {
    expect(
      await addEstimateItemDialogPage.isGivenListOfCLItemsSelected(
        0,
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 4
      )
    ).toBe(true);
  });

  it('Test10 - The user should be able to select multiple CL items from the middle pane using SHIFT + Down Arrow', async () => {
    await addEstimateItemDialogPage.clickOnTakeoffPaneHeader();
    await addEstimateItemDialogPage.selectItemsInTheMiddlePaneViaArrowDownKey(protractor.Key.SHIFT);
    expect(await addEstimateItemDialogPage.isAllTheItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it('Test11 - Pressing the enter key after making contiguous selection of CL items using SHIFT + Down Arrow should add the selected ones to takeoff items pane', async () => {
    await addEstimateItemDialogPage.getListOfItemsInTheSelectedStateFromTheMiddlePane();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });

  it('Test12 - The user should be able to select multiple CL items from the middle using SHIFT + Up Arrow', async () => {
    await addEstimateItemDialogPage.clickOnTakeoffPaneHeader();
    await addEstimateItemDialogPage.selectItemsInTheMiddlePaneViaArrowUpKey(protractor.Key.SHIFT);
    expect(await addEstimateItemDialogPage.isAllTheItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it('Test13 - The user should able to drag and drop the cl items selected using SHIFT + Up Arrow from the middle pane into takeoff items', async () => {
    await addEstimateItemDialogPage.dragAndDropSelectedItemsIntoTakeoffPane();
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });
});
