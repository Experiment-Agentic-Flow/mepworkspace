import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";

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
    await browser.sleep(2000);
  });

  afterEach(async () => {
    await estimateGridPage.removeAllItemsFromTheTakeoffPane();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to select non contiguous items from the middle pane using CTRL + Click", async () => {
    await estimateGridPage.getClItemsCountFromTheMiddlePane();
    await estimateGridPage.multiSelectNonContiguousCLItemsFromTheMiddlePane(0, EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    expect(await estimateGridPage.isGivenListOfCLItemsSelected(0, EstimateGridGlobals.clItemRowCountMiddlePane - 1, 2)).toBe(true);
  });

  it("Test02 - Other than the selected items the rest should be in the deselected state", async () => {
    expect(await estimateGridPage.isGivenListOfCLItemsDeselected(1, EstimateGridGlobals.clItemRowCountMiddlePane - 1, 2)).toBe(true);
  });

  it("Test03 - Pressing the enter key after making contiguous selection of CL items should add the selected ones to takeoff items pane", async () => {
    await estimateGridPage.getListOfCLItemsInSelectedState();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });

  it("Test04 - The user should be able to deselect a selected CL item using CTRL + Click", async () => {
    await estimateGridPage.multiSelectNonContiguousCLItemsFromTheMiddlePane(0, EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    await estimateGridPage.ctrlClickACLItemFromTheMiddlePane(0);
    expect(await estimateGridPage.isACLItemSelectedInTheMiddlePane(0)).toBe(false);
    await browser.sleep(3000);
  });

  it("Test05 - The user should able to drag and drop selected CL items from the middle pane into takeoff items", async () => {
    await estimateGridPage.dragAndDropSelectedCLItemsFromTheMiddlePane();
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });

  it("Test06 - The user should be able to select multiple CL items from the middle pane using CTRL + Down Arrow", async () => {
    await estimateGridPage.clickTakeoffItemsPaneHeader();
    await estimateGridPage.downArrowSelection(protractor.Key.CONTROL);
    expect(await estimateGridPage.isALLTheCLItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it("Test07 - Pressing the enter key after making non contiguous selection of CL items using CTRL + Down Arrow should add the selected ones to takeoff items pane", async () => {
    await estimateGridPage.getListOfCLItemsInSelectedState();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });

  it("Test08 - The user should be able to select multiple CL items from the middle using CTRL + Up Arrow", async () => {
    await estimateGridPage.clickTakeoffItemsPaneHeader();
    await estimateGridPage.upArrowSelection(protractor.Key.CONTROL);
    expect(await estimateGridPage.isALLTheCLItemsInTheMiddlePaneSelected()).toBe(true);
  });

  it("Test09 - The user should able to drag and drop the cl items selected using CTRL + Up Arrow from the middle pane into takeoff items", async () => {
    await estimateGridPage.dragAndDropSelectedCLItemsFromTheMiddlePane();
    expect(await estimateGridPage.isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane()).toBe(true);
  });
});