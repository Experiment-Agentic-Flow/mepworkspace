import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCLCreationData = require('../testData/data.json');

describe("Duplicate cost center validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    await costLibraryCreationPage.addNewCC();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Make sure that the duplicate cost center name error string is not displayed until the user tabs out of the cost center field", async () => {
    await browser.sleep(5000);
    await browser.driver.switchTo().activeElement().sendKeys(CLCreationGlobals.costCenterTextInputBar);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user hits Enter from the cost center name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string for the cost center name field", async () => {
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.duplicateCCName);
  });

  it("Test04 - Create button should be in the disabled state when there is a duplication in the cost center name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Cost Center name should be case insensitive", async () => {
    await costLibraryCreationPage.clearCostCenterName();
    await costLibraryCreationPage.addNewCC(CLCreationGlobals.costCenterTextInputBar.toLocaleUpperCase());
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Make sure that the create button still remains to be in the disabled state when there is a duplication error in the cost center name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test07 - Duplicate error message should disappear once the user rectifies the error in the cost center name field", async () => {
    await costLibraryCreationPage.clearCostCenterName();
    await costLibraryCreationPage.addNewCC();
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Ensure that the create button is enabled once the user rectifies the duplicate error in the cost center name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});
