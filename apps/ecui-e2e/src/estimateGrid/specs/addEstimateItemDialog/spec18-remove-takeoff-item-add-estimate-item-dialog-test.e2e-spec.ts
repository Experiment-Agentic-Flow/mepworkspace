import { async } from 'q';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { protractor } from 'protractor/built/ptor';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { NavigateToAnEstimateUtil } from '../../../estimateLandingPage/utils/navigation-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { browser } from 'protractor';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../../common/testData/data.json');

describe('Removing a CL Item from the Takeoff Pane', () => {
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

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Each items in the Takeoff Pane should contain X to remove', async () => {
    await addEstimateItemDialogPage.getSelectedMinorCodeFromLeftPane();
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    expect(await addEstimateItemDialogPage.isXIconDisplayedForEachTakeoffItem()).toBe(true);
  });

  it('Test02 - Pressing the enter/spacebar key when the X has the tab focus should remove the respective item from Takeoff Pane', async () => {
    await addEstimateItemDialogPage.dragAndDropAnItemIntoTakeoffPane(1);
    await addEstimateItemDialogPage.doubleClickTakeoffItemDescriptionField(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane()).not.toContain(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + AddEstimateItemDialogGlobals.itemSelectedViaDoubleClick
    );
  });

  it('Test03 - Takeoff Items count should be decremented by one everytime when the user removes an item from the Takeoff Pane by pressing the enter/spacebar key when X has the tab focus', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(1);
  });

  it('Test04 - Pressing the Delete key when the takeoff item has the tab focus should remove the corresponding item from the Takeoff Pane', async () => {
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.doubleClickTakeoffItemDescriptionField(1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.DELETE);
    expect(await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane()).not.toContain(
      AddEstimateItemDialogGlobals.selectedWBSMinorCode + ':' + AddEstimateItemDialogGlobals.itemSelectedViaDoubleClick
    );
  });

  it('Test05 - Takeoff Items count should be decremented by one everytime when the user removes an item from the Takeoff Pane by pressing the DELETE key when the respective item row has the tab focus', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(1);
  });

  it('Test06 - The user should be able to remove all the items from the Takeoff pane', async () => {
    await addEstimateItemDialogPage.removeAllItemsFromTheTakeoffPane();
    expect(await addEstimateItemDialogPage.getListOfItemsInTheTakeoffPane()).toEqual([]);
  });

  it('Test07 - Takeoff Items count should be 0 after removing all the items from the takeoff pane', async () => {
    expect(await addEstimateItemDialogPage.getTakeoffItemsCountFromHeader()).toEqual(0);
  });
});
