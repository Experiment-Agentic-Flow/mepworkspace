import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const jsonCLCreationData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Editing the Cost Center chip maximum character", () => {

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
    expect(await costLibraryCreationPage.newlyAddedCostCenterChip(0)).toBe(true);
  });

  it("Test02 - Editing the Cost Center name field must be no more than 30 characters long", async () => {
    await costLibraryCreationPage.editingCostCenterChip(0);
    browser.sleep(5000)
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await costLibraryCreationPage.enterCostCenterInEdit(jsonCommon.textInput.input31Characters);
    expect(await costLibraryCreationPage.isCostCenterFieldInEditBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string on editing the chip", async () => {
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.maxLength30char);
  });

  it("Test04 - Create button should be in the disabled state", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(false);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await costLibraryCreationPage.doesKeystrokeStopsOnReachingMaxLengthPlusOneInEditingCostCenter()).toBe(true);
  });

  it("Test06 - On clearing the 31 character in editing the chip max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(costLibraryCreationPage.isCostCenterFieldInEditBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the create button is enabled once the user rectifies the max length error", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  });

  it("Test08 - Make sure that the changes are saved upon editing a cost center chip", async () => {
    await costLibraryCreationPage.editingCostCenterChip(0);
    browser.sleep(5000)
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await costLibraryCreationPage.enterCostCenterInEdit(jsonCLCreationData.buttonText.create);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.getCostCenterChipName(0)).toBe(jsonCLCreationData.buttonText.create);
  })

});