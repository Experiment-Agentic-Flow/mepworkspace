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

describe("Editing Cost Center Chips Validation", () => {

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

  it("Test02 - Double clicking on a cost center chip should change the respective cost center to display its edit state", async () => {
    await costLibraryCreationPage.editingCostCenterChip(0);
    expect(await costLibraryCreationPage.costCenterInEditState()).toBe(true);
  });

  it("Test03 - User should be allowed to add new cost center by pressing the enter key", async () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await costLibraryCreationPage.addingANewCCNameByPressingEnterKey();
    expect (await costLibraryCreationPage.newlyAddedCostCenterChip(1)).toBe(true);
  });

  it("Test04 - Upon editing the cost center chips duplicate cost center names are not allowed", async () => {
    await costLibraryCreationPage.editingCostCenterChip(1);
    browser.sleep(6000)
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await costLibraryCreationPage.enterDuplicateCostCentername();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCostCenterFieldInEditBorderBottomRed()).toBe(true);
  });

  it("Test05 - Verify the duplicate error string", async () => {
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.duplicateCCName);
  });
});
