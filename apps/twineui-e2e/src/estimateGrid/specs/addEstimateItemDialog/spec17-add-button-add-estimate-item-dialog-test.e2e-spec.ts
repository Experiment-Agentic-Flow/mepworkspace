import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { async } from "q";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

describe("Add button - Add Estimate Dialog", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Add button should be in the disabled state by default", async () => {
    expect(await estimateGridPage.isAddButtonAddEstimateItemDialogEnabled()).toBe(false);
  });

  it("Test02 - Add button should get enabled once the user adds an item to the takeoff pane", async () => {
    await estimateGridPage.getClItemsCountFromTheMiddlePane();
    await estimateGridPage.shiftClickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await estimateGridPage.isAddButtonAddEstimateItemDialogEnabled()).toBe(true);
  });

  it("Test03 - Estimate grid has to be populated with the CL Items when the user clicks the add button after adding items to the takeoff pane", async () => {
    await estimateGridPage.getListOfTakeOffItemDescriptions();
    await estimateGridPage.clickAddButtonAddEstimateItemDialog();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.listOfTakeoffItemDescription);
  });

  it("Test04 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await estimateGridPage.getListOfItemDescriptionFromEstGrid()).toEqual(EstimateGridGlobals.listOfTakeoffItemDescription);
  });
});