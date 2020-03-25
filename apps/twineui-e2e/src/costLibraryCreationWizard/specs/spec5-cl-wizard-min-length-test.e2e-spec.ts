import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page"
import { generateUniqueName } from "../../common/utils/name-helper.util";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCommon = require('../../common/testData/data.json');

describe("Min length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - On entering single character, Error message for minimum length has to be displayed in the CL name field", async () => {
    await costLibraryCreationPage.enterCostLibraryname(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the min length error string for CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT);
    expect(await costLibraryCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it("Test03 - Create button should be in the disabled state when there is a min length error in the CL name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test04 - Ensure that the min length error message is retained until the user enters the third character in the CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar, protractor.Key.TAB);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test05 - As soon as the user enters the third character min length error message has to disappear from the CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT, jsonCommon.textInput.singleChar, protractor.Key.TAB);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomWhite()).toBe(true);
  });

  it("Test06 - Ensure that the create button is enabled once the user rectifies the min length error in the CL name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});