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

describe("Blank Cost Category name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.createCostCategory();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteExistingCostCategoryRow(0);
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon clearing the cost category name no error message should be displayed", async () => {
    await browser.sleep(3000);
    await costTypeTablePage.clearTheCostCategoryName(0);
    expect(await costTypeTablePage.isExistingCostCategoryFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - The user should be allowed to tab out from the cost category name field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isExistingCostCategoryFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test03 - After tab out from the cost category name field, cost type field should have the focus", async () => {
    //await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isExistingCostTypeFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test04 - Verify the error string thrown for cost category name field", async () => {
    expect(await costTypeTablePage.getNameErrorString(0)).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - ADD button should be in the disabled state when there is an error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test06 - The user should be allowed to access cost type drop down in the page when there is an error in the cost category name field", async () => {
    await costTypeTablePage.clickExistingCostTypeDropDown(0);
    expect(await costTypeTablePage.isExistingCostTypeDropdownListDisplayed()).toBeTruthy();
  });

  it("Test07 - Make sure that the required field error is still retained in the cost category name field", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test08 - ADD button should remain to be in disabled state", async() => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

});