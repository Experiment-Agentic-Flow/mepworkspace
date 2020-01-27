import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Duplicate cost category name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.getExistingCostCategoryName();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteNewlyAddedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate WBS name error message is not displayed until the user tabs out of the name field after entering duplicate name", async () => {
    await costTypeTablePage.enterCostCategoryName(CostTypeTableGlobals.existingCostCategoryName);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the cost category duplicate error string", async () => {
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCostTypeTableData.errorString.duplicateCostCategoryName);
  });

  it("Test04 - ADD button should be in the disabled state when there is a duplicate name error", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - Cost category name should be case insensitive", async () => {
    await costTypeTablePage.editCostCategoryName(CostTypeTableGlobals.existingCostCategoryName.toLocaleUpperCase());
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Duplicate error message for cost category field should disappear once the user rectifies the error", async () => {
    await costTypeTablePage.enterUniqueCostCategoryName();
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  xit("Test07 - Ensure that the ADD button is enabled once the user rectifies the duplicate name error", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

});