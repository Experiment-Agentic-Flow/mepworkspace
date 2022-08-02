import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Duplicate cost category name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.getExistingCostCategoryName(0);
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDownListItem(1);
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Make sure that the duplicate cost category name error message is not displayed until the user tabs out of the name field after entering duplicate name", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(CostTypeTableGlobals.existingCostCategoryName);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string in the cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCostTypeTableData.errorString.duplicateCostCategoryName);
  });

  it("Test04 - ADD button should be in the disabled state when there is a duplication error in the cost category name field ", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - All the existing cost category fields should be in the disabled state until the user rectifies the duplicate error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test06 - All the existing cost type dropdowns should be in the disabled state until the user rectifies the duplicate error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test07 - Cost category name should be case insensitive", async () => {
     await costTypeTablePage.editCostCategoryNameNewRow(CostTypeTableGlobals.existingCostCategoryName.toLocaleUpperCase());
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - Duplicate error message for cost category name field should disappear once the user rectifies the error", async () => {
    await costTypeTablePage.editCostCategoryNameNewRow();
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(false);
  });

  it("Test09 - ADD button should be in the enabled state when there is duplication error in the cost category name field", async () => {
    await costTypeTablePage.isSnackbarDisplayed();
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test10 - All the existing cost category fields should be in the enabled state when the user rectifies the duplicate error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(true);
  });

  it("Test11 - All the existing cost type dropdowns should be in the enabled state when the user rectifies the duplicate error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(true);
  });


});