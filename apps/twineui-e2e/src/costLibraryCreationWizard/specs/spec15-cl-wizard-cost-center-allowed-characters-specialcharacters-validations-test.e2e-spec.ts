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

describe("Allowed characters and special characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the cost center name field", async () => {
    await costLibraryCreationPage.enableMultiPricingToggle();
    await costLibraryCreationPage.enterNewCostCenter(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.getCostCenterChipName(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Cost center field should accept alphanumeric characters", async () => {
    await costLibraryCreationPage.enterNewCostCenter(jsonCommon.textInput.inputAlphanumeric);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Cost center name field should accept all the special characters", async () => {
    await costLibraryCreationPage.enterNewCostCenter(jsonCommon.textInput.specialCharacters);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

});
