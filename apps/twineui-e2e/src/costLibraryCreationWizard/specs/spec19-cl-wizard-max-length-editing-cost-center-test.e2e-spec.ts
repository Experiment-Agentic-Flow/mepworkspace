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

describe("Max length check upon editing a cost center chip", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    await costLibraryCreationPage.addNewCC();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Upon editing cost center chip, it must accept no more than 30 characters", async () => {
    await costLibraryCreationPage.doubleClickCostCenterChip(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.CONTROL, protractor.Key.SHIFT, protractor.Key.ARROW_LEFT), protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(31));
    expect(await costLibraryCreationPage.isCCEditBarRedInColor()).toBe(true);
  });

  it("Test02 - Verify the max length error string upon editing a cost center chip", async () => {
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.maxLength30char);
  });

  it("Test03 - Create button should be in the disabled state when there is a max length error in the cost center edit bar", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  // it("Test04 - Keystroke should be stopped upon reaching the max length plus one while editing a cost center chip", async () => {
  //   browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
  //   await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.input200Characters);
  //   expect(await costLibraryCreationPage.isKeystrokeStopsOnReachingMaxLengthPlusOneInCCEditBar()).toBe(true);
  // });

  it("Test05 - On clearing the 31st character, max length error message has to disappear while editing a cost center chip", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await costLibraryCreationPage.isCCEditBarBlueInColor()).toBe(true);
  });

  it("Test06 - Ensure that the create button is enabled once the user rectifies the max length error upon editing a cost center chip", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test07 - Make sure that the changes are saved upon editing a cost center chip", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCLCreationData.buttonText.create, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await costLibraryCreationPage.getCostCenterChipText(0)).toBe(jsonCLCreationData.buttonText.create);
  });

});