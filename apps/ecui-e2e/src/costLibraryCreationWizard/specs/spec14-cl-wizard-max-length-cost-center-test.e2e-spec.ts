import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCLCreationData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Max length validations - Cost center", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Cost Center name field has to accept upto 30 characters", async () => {
    await browser.sleep(5000);
    await costLibraryCreationPage.clearCostCenterName();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30));
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Cost Center name field must be no more than 30 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1));
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string for the cost center name field", async () => {
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.maxLength30char);
  });

  it("Test04 - Create button should be in the disabled state when there is a max length error in the cost center name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one in the cost center name field", async () => {
    await costLibraryCreationPage.clearCostCenterName();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(200));
    expect(await costLibraryCreationPage.isKeystrokeStopsOnReachingMaxLengthPlusOneInCostCenter()).toBe(true);
  });

  it("Test06 - On clearing the 31st character max length error message has to disappear in the cost center name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the create button is enabled once the user rectifies the max length error in the cost center name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });
  
});
