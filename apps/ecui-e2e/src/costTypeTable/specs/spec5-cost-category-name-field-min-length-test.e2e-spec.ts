import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const costTypeTablePage = new CostTypeTablePage();
const systemLevelTablePage = new SystemLevelTablePage();
const jsonCommon = require('../../common/testData/data.json');



describe("Cost category name min length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDownListItem(1);
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Make sure that Cost category name field has min length restrictions", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the min length error string on the cost category name field when the user enters a single character", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it("Test03 - Ensure that the add button is disabled when there is a min length error in the name field - Case 1", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - All the existing cost category fields should be in the disabled state until the user rectifies the min length error in the cost category name field - Case 1", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test05 - All the existing cost type dropdowns should be in the disabled state until the user rectifies the min length error in the cost category name field - Case 1", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test06 - Ensure that the min length error message is retained in the cost category name field until the user enters the third character", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Verify the min length error string on the cost category name field when the user enters double character", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it("Test08 - Ensure that the add button is disabled when there is a min length error in the name field - Case 2", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test09 - All the existing cost category fields should be in the disabled state until the user rectifies the min length error in the cost category name field - Case 2", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test10 - All the existing cost type dropdowns should be in the disabled state until the user rectifies the min length error in the cost category name field - Case 2", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test11 - As soon as the user enters the third character error message displayed for minimum length has to disappear", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(false);
  });

  it("Test12 - Ensure that the add button is enabled when there is no min length error in the cost category name field", async () => {
    await costTypeTablePage.isSnackbarDisplayed();
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test13 - All the existing cost category fields should be in the enabled state when the user rectifies the min length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(true);
  });

  it("Test14 - All the existing cost type dropdowns should be in the enabled state when the user rectifies the min length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(true);
  });
  
});