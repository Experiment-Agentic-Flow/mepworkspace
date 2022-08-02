import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser, protractor } from 'protractor';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Selecting a CL item from the middle pane', () => {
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

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Upon selecting an item from the middle pane by double clicking on it should populate the respective item in the Takeoff Items pane', async () => {
    await addEstimateItemDialogPage.getSelectedMinorCodeFromLeftPane();
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    expect(await addEstimateItemDialogPage.getTakeoffItemCodeDesc(0)).toBe(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + AddEstimateItemDialogGlobals.itemSelectedViaDoubleClick
    );
  });

  it('Test02 - Takeoff Items count should be incremented by one everytime when the user selects an item from the middle pane by double clicking on an item', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(1);
  });

  it('Test03 - Pressing the enter/spacebar key when a CL item in the middle pane has the tab focus should populate the Takeoff pane with the respective item', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.getTakeoffItemCodeDesc(1)).toBe(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode +
        ':' +
        (await addEstimateItemDialogPage.getItemCodeDescFromMiddlePane(1))
    );
  });

  it('Test04 - Takeoff Items count should be incremented by one everytime when the user selects an item from the middle pane', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(2);
  });

  it('Test05 - User should be able to drag an item from the middle pane and drop it into the Takeoff Items pane', async () => {
    await addEstimateItemDialogPage.dragAndDropAnItemIntoTakeoffPane(2);
    expect(await addEstimateItemDialogPage.getTakeoffItemCodeDesc(2)).toBe(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + AddEstimateItemDialogGlobals.droppedCLItem
    );
  });

  it('Test06 - Takeoff Items count should be incremented by one everytime when the user drops a CL item into the shopping cart', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(3);
  });

  it('Test07 - The user can add the same item(from the middle pane) multiple number of times to the Takeoff Items pane', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.getTakeoffItemCodeDesc(3)).toBe(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + AddEstimateItemDialogGlobals.droppedCLItem
    );
  });

  it('Test08 - Takeoff Items count should be incremented by one even when the user adds the same CL item again to the shopping cart', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(4);
  });

  it('Test09 - The items in the Takeoff Pane has to be retained even if the user selects a different WBS from the WBS dropdown list', async () => {
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(4);
  });
});
