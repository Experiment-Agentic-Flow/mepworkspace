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

describe("Blank cost center", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should not be allowed to tab out/click away from the cost center bounding box by leaving it blank", async () => {
    await costLibraryCreationPage.enableMultiPricingToggle();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Make sure that the create button is disabled when there is an error in the cost center bounding box", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(false);
  });

  it("Test03 - User should be allowed to access other components in the page when there is an error message in cost center field", async () => {
    await costLibraryCreationPage.disableMultiPricingToggle();
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  });
});
