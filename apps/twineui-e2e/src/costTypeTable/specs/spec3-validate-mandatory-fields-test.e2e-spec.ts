import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { NavigateToCTT } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToCTT = new NavigateToCTT();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCommon = require('../../common/testData/data.json');

describe("Mandatory field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToCTT.navigateToCTT();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - User should not be allowed to tab out of the cost category name field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the error string thrown for cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - User should not be allowed to tab away from the cost type dropdown by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostTypeFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the error string thrown for cost type field", async () => {
    expect(await costTypeTablePage.getCostTypeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - Defining either of the mandatory field with a valid entry should rectify the respective field error - CC", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow();
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(false);
  });

  it("Test06 - Make sure that the mandatory field error message thrown for cost type field is still retained", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getCostTypeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test07 - Add button should not be enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test08 - Make sure that the existing cost category fields are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test09 - Make sure that the existing cost type dropdowns are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test10 - Defining either of the mandatory field with a valid entry should rectify the respective field error - CT", async () => {
    await costTypeTablePage.clearTheNewlyAddedCostCategoryInputField();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDownListItem(1);
    expect(await costTypeTablePage.isNewlyAddedCostTypeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test11 - Make sure that the mandatory field error message is displayed for cost category field", async () => {
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test12 - Add button should not be enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test13 - Make sure that the existing cost category fields are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test14 - Make sure that the existing cost type dropdowns are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

});