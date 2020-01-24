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

describe("Remove Cost Center Chips Validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should be allowed to add new cost center by clicking on the Add new Cost Center/Location option", async () => {
    await costLibraryCreationPage.enableMultiPricingToggle();
    await costLibraryCreationPage.addingANewCCName();
    expect (await costLibraryCreationPage.newlyAddedCostCenterChip(0)).toBe(true);
  });

  it("Test02 - The user should be able to remove a cost center by clicking on delete icon of the respective cost center chip", async () => {
    await costLibraryCreationPage.removeCostCenterChip(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - The user should be allowed to add new cost center by clicking on the Add new Cost Center/Location option", async () => {
    await costLibraryCreationPage.addingANewCCName();
    expect (await costLibraryCreationPage.newlyAddedCostCenterChip(0)).toBe(true);
  });

  it("Test04 - Ensure that the user is able to remove a cost center chip by clearing the respective cost center's text while editing", async () => {
    await costLibraryCreationPage.editingCostCenterChip(0);
    await browser.sleep(6000)
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test05 - Make sure that the create button is disabled after removing the last available cost center chip", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(false);
  });

});
