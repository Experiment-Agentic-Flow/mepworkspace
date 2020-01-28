import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const jsonCLCreationData = require('../testData/data.json');

describe("Cost library creation wizard - Esc key validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Verify that the user is able to close the cost library creation wizard by clicking the Esc button", async () => {
    await costLibraryCreationPage.clickEscButton();
    expect(await librariesPage.isAddCostLibraryButtonDisplayed()).toBe(true);
  });

  it("Test02 - Pressing the Esc key through keyboard should close the creation wizard", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ESCAPE);
    expect(await librariesPage.isAddCostLibraryButtonDisplayed()).toBe(true);
  });

  it("Test03 - Verify the esc button text", async () => {
    expect(await costLibraryCreationPage.getEscButtonText()).toBe(jsonCLCreationData.buttonText.esc);
  });

});
