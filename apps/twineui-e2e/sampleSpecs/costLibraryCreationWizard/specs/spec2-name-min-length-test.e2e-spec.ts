import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const jsonCommon = require('../../common/testData/data.json');

describe("Cost library name min length validations", () => {

  beforeAll(async () => {

    await loginIfUserIsNotAlreadyLoggedIn();

    await librariesPage.clickAddCostLibraryButton();

  });

  afterAll(async () => {

    await costLibraryCreationPage.clickOnEscButton();

  });

  it("Test 01 - On entering single character, Error message for minimum length has to be displayed", async () => {

    await costLibraryCreationPage.enterCostLibraryname(jsonCommon.textInput.singleChar);

    await costLibraryCreationPage.clickOnNameField();

    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);

    expect(costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);

  });

  it("Test 02 - Verify the min length error string", async () => {

    expect(costLibraryCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.minLength3Char);

  });

  it("Test 03 - Ensure that the create button is disabled when there is an min length error in the name field", async () => {

    expect(costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);

  });

  it("Test 04 - Ensure that the min length error message is retained until the user enters the third character", async () => {

    await costLibraryCreationPage.clickOnNameField();

    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar, protractor.Key.TAB);

    expect(costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);

  });

  it("Test 05 - As soon as the user enters the third character error message displayed for minimum length has to disappear", async () => {

    await costLibraryCreationPage.clickOnNameField();

    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar, protractor.Key.TAB);

    expect(costLibraryCreationPage.isNameFieldBorderBottomWhite()).toBe(true);

  });

  it("Test 06 - Ensure that the create button is enabled once the user rectifies the min length error", async () => {

    expect(costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);

  });

})