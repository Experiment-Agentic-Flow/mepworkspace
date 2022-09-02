import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page"

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCommon = require('../../common/testData/data.json');

describe("Max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - CL name field has to accept upto 100 characters", async () => {
    await costLibraryCreationPage.enterCostLibraryname(jsonCommon.textInput.input100Characters);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - CL name field must be no more than 100 characters long", async () => {
    await costLibraryCreationPage.enterCostLibraryname(jsonCommon.textInput.input101Characters);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string for CL name field", async () => {
    expect(await costLibraryCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.maxLength100char);
  });

  it("Test04 - Create button should be in the disabled state when there is a max length error in the CL name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one in the CL name field", async () => {
    expect(await costLibraryCreationPage.isKeystrokeStopsOnReachingMaxLengthPlusOne()).toBe(true);
  });

  it("Test06 - On clearing the 101st character max length error message has to disappear in the CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the create button is enabled once the user rectifies the max length error in the CL name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});
