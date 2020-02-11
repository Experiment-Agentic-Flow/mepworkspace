import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCommon = require('../../common/testData/data.json');

describe("Mandatory field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - User should not be allowed to tab out of the cost category name field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the error string thrown for cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - User should not be allowed to tab away from the cost type dropdown by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.isCostTypeFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the error string thrown for cost type field", async () => {
    expect(await costTypeTablePage.getCostTypeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - Defining either of the mandatory field with a valid entry should rectify the respective field error - CC", async () => {
    await costTypeTablePage.enterCostCategoryName();
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(false);
  });

  it("Test06 - Make sure that the mandatory field error message thrown for cost type field is still retained", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getCostTypeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test07 - Add button should not be enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test08 - Make sure that the existing cost category fields are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test09 - Make sure that the existing cost type dropdowns are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test10 - Defining either of the mandatory field with a valid entry should rectify the respective field error - CT", async () => {
    await costTypeTablePage.clearTheCostCategoryName();
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
    expect(await costTypeTablePage.isCostTypeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test11 - Make sure that the mandatory field error message is displayed for cost category field", async () => {
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test12 - Add button should not be enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test13 - Make sure that the existing cost category fields are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test14 - Make sure that the existing cost type dropdowns are not enabled upon defining any one of the mandatory fields", async () => {
    expect(await costTypeTablePage.isExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

});