import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCommon = require('../../common/testData/data.json');

describe("Mandatory field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Make sure mandatory field error message is displayed under the cost category name field when the user tries to tab out of it by leaving blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the mandatory field error string thrown for cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - Make sure mandatory field error message is displayed under the cost type dropdown field when the user tries to tab out of it by leaving blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostTypeFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the mandatory field error string thrown for cost type dropdown field", async () => {
    expect(await costTypeTablePage.getCostTypeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - Defining cost category name field with a valid entry should rectify the respective field error", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow();
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(false);
  });

  it("Test06 - Make sure that the mandatory field error message thrown for cost type dropdown field is still retained", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getCostTypeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test07 - Add button should not be enabled upon defining just one of the mandatory fields - CC", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test08 - Make sure that the existing cost category name fields are not enabled upon defining just one of the mandatory fields - CC", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test09 - Make sure that the existing cost type dropdowns are not enabled upon defining just one of the mandatory fields - CC", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test10 - Defining cost type dropdown field with a valid entry should rectify the respective field error", async () => {
    await costTypeTablePage.clearTheNewlyAddedCostCategoryInputField();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDownListItem(1);
    expect(await costTypeTablePage.isNewlyAddedCostTypeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test11 - Make sure that the mandatory field error message is displayed for cost category name field", async () => {
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test12 - Add button should not be enabled upon defining just one of the mandatory fields - CT", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test13 - Make sure that the existing cost category name fields are not enabled upon defining just one of the mandatory fields - CT", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test14 - Make sure that the existing cost type dropdowns are not enabled upon defining just one of the mandatory fields - CT", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

});