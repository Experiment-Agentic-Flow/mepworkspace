import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

describe("Contiguous selection of CL items from the middle pane", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
  });

  afterEach(async () => {
    await estimateGridPage.removeAllItemsFromTheTakeoffPane();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  // it("Test01 - The user should be able to select contiguous items from the middle pane using SHIFT+CLICK and then drop those into the Takeoff Items pane", async () => {
  //   await estimateGridPage.getClItemsCountFromTheMiddlePane();
  //   await estimateGridPage.shiftClickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 1);
  //   await estimateGridPage.dragAndDropSelectedCLItemsFromTheMiddlePane();
  //   expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  // });

  it("Test01 - The user should be able to select contiguous items from the middle pane using SHIFT + Click", async () => {
    await estimateGridPage.getClItemsCountFromTheMiddlePane();
    await estimateGridPage.multiSelectContiguousCLItemsFromTheMiddlePane(1, EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    expect(await estimateGridPage.isGivenListOfCLItemsSelected(1, EstimateGridGlobals.clItemRowCountMiddlePane - 1)).toBe(true);
  });

  it("Test02 - Other than the selected items the rest should be in the deselected state", async () => {
    expect(await estimateGridPage.isACLItemSelectedInTheMiddlePane(0)).toBe(false);
  });

  it("Test03 - The user should be able to deselect a selected CL item using CTRL + Click", async () => {
    await estimateGridPage.ctrlClickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    expect(await estimateGridPage.isACLItemSelectedInTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 1)).toBe(false);
  });

  it("Test04 - The user should able to drag and drop selected CL items from the middle pane into takeoff items", async () => {
    await estimateGridPage.dragAndDropSelectedCLItemsFromTheMiddlePane();
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });

  it("Test05 - Clicking away from the middle pane should deselect the selected CL items", async () => {
    await estimateGridPage.clickTakeoffItemsPaneHeader();
    expect(await estimateGridPage.isALLTheCLItemsInTheMiddlePaneDeselected()).toBe(true);
  });

  it("Test06 - When none of the CL items has the tab focus SHIFT + Click on a CL item should select contiguous CL items starting from the first", async () => {
    await estimateGridPage.shiftClickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    expect(await estimateGridPage.isGivenListOfCLItemsSelected(0, EstimateGridGlobals.clItemRowCountMiddlePane - 1)).toBe(true);
  });

  it("Test07 - Pressing the enter key after making contiguous selection of CL items should add the selected ones to takeoff items pane", async () => {
    await estimateGridPage.getListOfCLItemsInSelectedState();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });

  it("Test08 - The user should be able to deselect the selected CL items using SHIFT + Click", async () => {
    await estimateGridPage.shiftClickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 4);
    expect(await estimateGridPage.isGivenListOfCLItemsDeselected(EstimateGridGlobals.clItemRowCountMiddlePane - 3, EstimateGridGlobals.clItemRowCountMiddlePane - 1)).toBe(true);
  });

  it("Test09 - Other than the ones which were deselected using SHIFT + Click, the rest should be in the selected state", async () => {
    expect(await estimateGridPage.isGivenListOfCLItemsSelected(0, EstimateGridGlobals.clItemRowCountMiddlePane - 4)).toBe(true);
  });

  it("Test10 - The user should be able to select multiple CL items from the middle pane using SHIFT + Down Arrow", async () => {
    await estimateGridPage.clickTakeoffItemsPaneHeader();
    await estimateGridPage.downArrowSelection(protractor.Key.SHIFT);
    expect(await estimateGridPage.isALLTheCLItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it("Test11 - Pressing the enter key after making contiguous selection of CL items using SHIFT + Down Arrow should add the selected ones to takeoff items pane", async () => {
    await estimateGridPage.getListOfCLItemsInSelectedState();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });

  it("Test12 - The user should be able to select multiple CL items from the middle using SHIFT + Up Arrow", async () => {
    await estimateGridPage.clickTakeoffItemsPaneHeader();
    await estimateGridPage.upArrowSelection(protractor.Key.SHIFT);
    expect(await estimateGridPage.isALLTheCLItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it("Test13 - The user should able to drag and drop the cl items selected using SHIFT + Up Arrow from the middle pane into takeoff items", async () => {
    await estimateGridPage.dragAndDropSelectedCLItemsFromTheMiddlePane();
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });

});