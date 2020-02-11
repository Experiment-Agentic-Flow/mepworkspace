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
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.getExistingCostCategoryName(0);
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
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
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCostTypeTableData.errorString.duplicateCostCategoryName);
  });

  it("Test04 - ADD button should be in the disabled state when there is a duplicate name error", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - All the existing cost category fields should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test06 - All the existing cost type dropdowns should be in the disabled state until the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test07 - Cost category name should be case insensitive", async () => {
     await costTypeTablePage.editCostCategoryName(CostTypeTableGlobals.existingCostCategoryName.toLocaleUpperCase());
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - Duplicate error message for cost category field should disappear once the user rectifies the error", async () => {
    await costTypeTablePage.editCostCategoryName();
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(false);
  });

  it("Test09 - ADD button should be in the enable state when there is a no duplicate name error", async () => {
    await costTypeTablePage.isSnackbarDisplayed();
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test10 - All the existing cost category fields should be in the enable state when the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldsEnabled()).toBe(true);
  });

  it("Test11 - All the existing cost type dropdowns should be in the enable state when the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isExistingCostTypeComboBoxesEnabled()).toBe(true);
  });


});