import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the cost center name field", async () => {
    await costLibraryCreationPage.addNewCC(jsonCommon.textInput.leadingTrailingSpace);
    expect(await costLibraryCreationPage.getCostCenterChipText(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Cost center name field should accept alphanumeric characters", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30, "alphanumeric"));
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Cost center name field should accept all the special characters", async () => {
    await costLibraryCreationPage.clearCostCenterName();
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

});
