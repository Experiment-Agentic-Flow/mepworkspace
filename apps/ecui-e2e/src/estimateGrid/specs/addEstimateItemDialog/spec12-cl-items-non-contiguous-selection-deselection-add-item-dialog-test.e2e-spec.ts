import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Non contiguous selection of CL items from the middle pane', () => {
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
  });

  afterEach(async () => {
    await addEstimateItemDialogPage.removeAllItemsFromTheTakeoffPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be able to select non contiguous items from the middle pane using CTRL + Click', async () => {
    await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane();
    await addEstimateItemDialogPage.selectNonContiguousCLItemsFromTheMiddlePane(
      0,
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    expect(
      await addEstimateItemDialogPage.isGivenListOfCLItemsSelected(
        0,
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1,
        2
      )
    ).toBe(true);
  });

  it('Test02 - Other than the selected items the rest should be in the deselected state', async () => {
    expect(
      await addEstimateItemDialogPage.isGivenListOfCLItemsDeselected(
        1,
        AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1,
        2
      )
    ).toBe(true);
  });

  it('Test03 - Pressing the enter key after making non contiguous selection of CL items should add the selected ones to takeoff items pane', async () => {
    await addEstimateItemDialogPage.getListOfItemsInTheSelectedStateFromTheMiddlePane();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });

  it('Test04 - The user should be able to deselect a selected CL item using CTRL + Click', async () => {
    await addEstimateItemDialogPage.selectNonContiguousCLItemsFromTheMiddlePane(
      0,
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    await addEstimateItemDialogPage.holdCtrlKeyAndClickAnItemInTheMiddlePane(0);
    expect(await addEstimateItemDialogPage.isItemSelectedInTheMiddlePane(0)).toBe(false);
  });

  it('Test05 - The user should able to drag and drop selected CL items from the middle pane into takeoff items', async () => {
    await addEstimateItemDialogPage.dragAndDropSelectedItemsIntoTakeoffPane();
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });

  it('Test06 - The user should be able to select multiple CL items from the middle pane using CTRL + Down Arrow', async () => {
    await addEstimateItemDialogPage.clickOnTakeoffPaneHeader();
    await addEstimateItemDialogPage.selectItemsInTheMiddlePaneViaArrowDownKey(protractor.Key.CONTROL);
    expect(await addEstimateItemDialogPage.isAllTheItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it('Test07 - Pressing the enter key after making non contiguous selection of CL items using CTRL + Down Arrow should add the selected ones to takeoff items pane', async () => {
    await addEstimateItemDialogPage.getListOfItemsInTheSelectedStateFromTheMiddlePane();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });

  it('Test08 - The user should be able to select multiple CL items from the middle using CTRL + Up Arrow', async () => {
    await addEstimateItemDialogPage.clickOnTakeoffPaneHeader();
    await addEstimateItemDialogPage.selectItemsInTheMiddlePaneViaArrowUpKey(protractor.Key.CONTROL);
    expect(await addEstimateItemDialogPage.isAllTheItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it('Test09 - The user should able to drag and drop the cl items selected using CTRL + Up Arrow from the middle pane into takeoff items', async () => {
    await addEstimateItemDialogPage.dragAndDropSelectedItemsIntoTakeoffPane();
    expect(await addEstimateItemDialogPage.isAllTheSelectedItemsAddedToTheTakeoffPane()).toBe(true);
  });
});
