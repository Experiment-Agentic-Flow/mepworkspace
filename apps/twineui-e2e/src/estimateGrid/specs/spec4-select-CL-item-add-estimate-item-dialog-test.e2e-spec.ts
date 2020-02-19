import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Selecting a CL item from the middle pane", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithDesiredWBSAndEnableLibrarySharing();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await browser.sleep(5000);
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
  });

  it("Test01 - Upon selecting an item from the middle pane by double clicking on it should populate the respective item in the Takeoff Items pane", async () => {
    await estimateGridPage.getSelectedMinorCodeFromLeftPane();
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    expect(await estimateGridPage.getTakeoffPaneItemCodeDesc(0)).toBe(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.clItemSelectedThroughDoubleClick);
  });

  it("Test02 - Takeoff Items count should be incremented by one everytime when the user selects an item from the middle pane by double clicking on an item", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(1);
  });

  it("Test03 - Pressing the enter/spacebar key when a CL item in the middle pane has the tab focus should populate the Takeoff pane with the respective item", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(await estimateGridPage.getTakeoffPaneItemCodeDesc(1)).toBe(EstimateGridGlobals.selectedWBSMinorCode + ":" + await estimateGridPage.getACLItemRowCodeDescFromLeftPane(1));
  });

  it("Test04 - Takeoff Items count should be incremented by one everytime when the user selects an item from the middle pane", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(2);
  });

  it("Test05 - User should be able to drag an item from the middle pane and drop it into the Takeoff Items pane", async () => {
    await estimateGridPage.dragAndDropACLItemFromTheMiddlePane(2);
    expect(await estimateGridPage.getTakeoffPaneItemCodeDesc(2)).toBe(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.droppedCLItem);
  });

  it("Test06 - Takeoff Items count should be incremented by one everytime when the user drops a CL item into the shopping cart", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(3);
  });

  it("Test07 - The user can add the same item(from the middle pane) multiple number of times to the Takeoff Items pane", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(await estimateGridPage.getTakeoffPaneItemCodeDesc(3)).toBe(EstimateGridGlobals.selectedWBSMinorCode + ":" + EstimateGridGlobals.droppedCLItem);
  });

  it("Test08 - Takeoff Items count should be incremented by one even when the user adds the same CL item again to the shopping cart", async () => {
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(4);
  });

  it("Test09 - The items in the Takeoff Pane has to be retained even if the user selects a different WBS from the WBS dropdown list", async () => {
    await estimateGridPage.selectAWBSFromWBSDropDownListAddEstItemDialog(jsonCommon.sampleCLAndWBSes.wbses[1]);
    expect(await estimateGridPage.getTakeoffItemsCountFromHeader()).toEqual(4);
  });
})