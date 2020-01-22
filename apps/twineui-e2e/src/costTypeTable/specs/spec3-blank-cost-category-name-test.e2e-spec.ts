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

describe("Blank WBS name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteUndefinedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon clearing the cost category name no error message should be displayed", async () => {
   // await browser.sleep(3000);
    await costTypeTablePage.clearTheCostCategoryName();
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The user should be allowed to tab out from the cost category name field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - After tab out from the cost category name field cost type field should have the focus", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostTypeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test04 - Verify the error string thrown for cost category name field", async () => {
    expect(await costTypeTablePage.getNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - Create button should be in the disabled state when there is an error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test06 - The user should be allowed to access cost type drop down in the page when there is an error in the cost category name field", async () => {
    await costTypeTablePage.clickOnUndefinedDropDown();
    expect(await costTypeTablePage.getUndefinedCostTypeDropdownList()).toBeTruthy();
  });

  it("Test07 - Make sure that the required field error is still retained in the cost category name field", async () => {
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - Create button should remain to be in disabled state", async() => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

});