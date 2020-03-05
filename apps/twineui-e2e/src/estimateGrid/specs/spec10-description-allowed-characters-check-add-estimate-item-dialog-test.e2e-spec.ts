import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../estimateCreationWizard/utils/create-estimate-helper.util";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browser, protractor } from "protractor";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check takeoff items pane", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await browser.sleep(1500);
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
  });

  afterEach(async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the description field", async () => {
    await estimateGridPage.editItemDescriptionInTheTakeoffPane(0, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.sleep(2000);
    expect(await estimateGridPage.getItemDescriptionFromTakeoffPane(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Description field should accept alphanumeric characters", async () => {
    await estimateGridPage.editItemDescriptionInTheTakeoffPane(0, generateUniqueName(20, "alphanumericCharacters"));
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Cost library name field should accept all the special characters", async () => {
    await estimateGridPage.editItemDescriptionInTheTakeoffPane(0, jsonCommon.textInput.specialCharacters);
    expect(await estimateGridPage.isTakeoffItemsPaneDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

}); 