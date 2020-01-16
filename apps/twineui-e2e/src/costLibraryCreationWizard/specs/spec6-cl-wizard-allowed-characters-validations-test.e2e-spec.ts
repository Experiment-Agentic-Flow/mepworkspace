import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const jsonCLCreationData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the cost library name field", async () => {
    await browser.sleep(3000);
    await costLibraryCreationPage.enterCostLibraryname(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.getCostLibraryName()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Cost library name field should accept alphanumeric characters", async () => {
    await costLibraryCreationPage.enterCostLibraryname(jsonCommon.textInput.inputAlphanumeric);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Cost library name field should accept all the special characters", async () => {
    await costLibraryCreationPage.enterCostLibraryname(jsonCommon.textInput.specialCharacters);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

});
