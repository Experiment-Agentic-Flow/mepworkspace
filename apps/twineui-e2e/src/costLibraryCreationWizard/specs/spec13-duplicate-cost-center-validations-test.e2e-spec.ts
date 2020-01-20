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

describe("Duplicate cost center validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Make sure that the duplicate cost center name error message is not displayed until the user tabs out of the cost center field", async () => {
    await costLibraryCreationPage.enableMultiPricingToggle();
    await costLibraryCreationPage.addingANewCCNameByPressingEnterKey();
    await costLibraryCreationPage.enterDuplicateCostCentername(0);
    expect (await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as son as the user hit tab from the cost center field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.duplicateCCName);
  });

  it("Test04 - Create button should be in the disabled state", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(false);
  });

  it("Test05 - WBS name should be case insensitive", async () => {
    await costLibraryCreationPage.costCenterCaseInsensitive(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  // it("Test06 - Duplicate error message should disappear once the user rectifies the error", async () => {
  //   await costLibraryCreationPage.enterNewCLName();
  //   expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  // });

  // it("Test07 - Ensure that the create button is enabled once the user rectifies the max length error", async () => {
  //   expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  // });

});
