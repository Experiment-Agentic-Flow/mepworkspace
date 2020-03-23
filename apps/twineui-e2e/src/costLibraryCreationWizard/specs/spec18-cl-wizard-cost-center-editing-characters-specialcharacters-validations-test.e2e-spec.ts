import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCommon = require('../../common/testData/data.json');

describe("Cost center edit bar allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    await costLibraryCreationPage.addNewCC();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Leading and trailing spaces should be trimmed by editing the cost center field", async () => {
    await costLibraryCreationPage.doubleClickCostCenterChip(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.leadingTrailingSpace, protractor.Key.TAB);
    await costLibraryCreationPage.getCostCenterChipText(0);
    expect(await CLCreationGlobals.costCenterChipText).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Upon editing cost center edit bar should accept alphanumeric characters", async () => {
    await costLibraryCreationPage.doubleClickCostCenterChip(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30, "alphanumeric"));
    expect(await costLibraryCreationPage.isCCEditBarBlueInColor()).toBe(true);
  });

  it("Test03 - Upon editing cost center edit bar should accept all the special characters", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await costLibraryCreationPage.isCCEditBarBlueInColor()).toBe(true);
  });

});
