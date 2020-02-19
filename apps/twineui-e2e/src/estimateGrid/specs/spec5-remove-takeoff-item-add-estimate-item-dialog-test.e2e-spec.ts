import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { protractor } from "protractor/built/ptor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser } from "protractor";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

describe("Removing a CL Item from the Takeoff Pane", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    // await createNewLibraryUtil.createNewLibraryWithDesiredWBSAndEnableLibrarySharing();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Each items in the Takeoff Pane should contain X to remove", async () => {
    await estimateGridPage.getSelectedMinorCodeFromLeftPane();
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    expect(await estimateGridPage.isXIconDisplayedForEveryTakeoffItem()).toBe(true);
  });

  it("Test02 - Pressing the enter/spacebar key when the X has the tab focus should remove the respective item from Takeoff Pane", async () => {
    await estimateGridPage.dragAndDropACLItemFromTheMiddlePane(1);                               
    await estimateGridPage.clickTakeoffItemsPaneHeader();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    expect(await estimateGridPage.getListOfTakeOffItems()).not.toContain(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.clItemSelectedThroughDoubleClick);
  });

  it("Test03 - Takeoff Items count should be decremented by one everytime when the user removes an item from the Takeoff Pane by pressing the enter/spacebar key when X has the tab focus", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(1);
  });

  it("Test04 - Pressing the Delete key should remove the item from the Takeoff Pane when the respective item has the tab focus", async () => {
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await estimateGridPage.clickTakeoffItemsPaneHeader();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.DELETE);
    expect(await estimateGridPage.getListOfTakeOffItems()).not.toContain(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.clItemSelectedThroughDoubleClick);
  });

  it("Test05 - Takeoff Items count should be decremented by one everytime when the user removes an item from the Takeoff Pane by pressing the DELETE key when the respective item row has the tab focus", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(1);
  });

  it("Test06 - The user should be able to remove all the items from the Takeoff pane", async () => {
    await estimateGridPage.removeAllItemsFromTheTakeoffPane();
    expect(await estimateGridPage.getListOfTakeOffItems()).toEqual([]);
  });

  it("Test07 - Takeoff Items count should be 0 after removing all the items from the takeoff pane", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(0);
  });

});