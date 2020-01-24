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

describe("Editing the Cost Center chip allowed characters and special characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should be allowed to add new cost center by clicking on the Add new Cost Center/Location option", async () => {
    await browser.sleep(3000);
    await costLibraryCreationPage.enableMultiPricingToggle();
    await costLibraryCreationPage.addingANewCCName();
    expect (await costLibraryCreationPage.newlyAddedCostCenterChip(0)).toBe(true);
  });

  it("Test02 - Leading and trailing spaces should be trimmed by editing the cost center field", async () => {
    await costLibraryCreationPage.editingCostCenterChip(0);
    browser.sleep(6000)
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await costLibraryCreationPage.enterCostCenterInEdit(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.getCostCenterChipName(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test03 - Editing the Cost center field should accept alphanumeric characters", async () => {
    await costLibraryCreationPage.editingCostCenterChip(0);
    browser.sleep(6000)
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await costLibraryCreationPage.enterCostCenterInEdit(jsonCommon.textInput.inputAlphanumeric);
    expect(await costLibraryCreationPage.isCostCenterFieldInEditBorderBottomBlue()).toBe(true);
  });

  it("Test04 - Editing the Cost center name field should accept all the special characters", async () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await costLibraryCreationPage.enterCostCenterInEdit(jsonCommon.textInput.specialCharacters);
    expect(await costLibraryCreationPage.isCostCenterFieldInEditBorderBottomBlue()).toBe(true);
  });

});
