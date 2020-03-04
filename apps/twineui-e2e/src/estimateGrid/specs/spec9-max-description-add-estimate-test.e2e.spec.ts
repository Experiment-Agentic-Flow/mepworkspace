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

describe("Max length validaiton in description", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await estimateGridPage.clickAddItemsButton();
    await estimateGridPage.clickExpandCollapseIconWBSPane(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await estimateGridPage.selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(0);
  });

  beforeEach(async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Description field has to accept upto 300 characters", async () => {
    await estimateGridPage.editDescription(0, generateUniqueName(300));
    expect(await estimateGridPage.editDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Description field must be no more than 300 characters log", async () => {
    await estimateGridPage.editDescription(0, generateUniqueName(301));
    expect(await estimateGridPage.editDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.getDescriptionErrorString(0)).toBe(jsonCommon.errorString.maxLength300char);
  });

  it("Test04 - Add button should be in the disabled state", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await estimateGridPage.isAddItemButtonEnabled()).toBe(false);
  });

  it("Test05 - On clearing the character max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await estimateGridPage.clearDescriptionField();
    expect(await estimateGridPage.editDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ensure that the Add button is enabled once the user rectifies the max length error", async () => {
    expect(await estimateGridPage.isAddItemButtonEnabled()).toBe(true);
  });

});