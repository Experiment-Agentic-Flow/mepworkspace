import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browserWaitUntilElementIsClickable } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';

const costTypeTablePage = new CostTypeTablePage();
const jsonCostTypeTableData = require('../testData/data.json');
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const jsonCommon = require('../../common/testData/data.json');



describe("Cost category name min length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.clickOnAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteUndefinedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - On entering single character, Error message for minimum length has to be displayed", async () => {
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the min length error string", async () => {
    expect(await costTypeTablePage.getNameErrorString()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it("Test03 - Ensure that the create button is disabled when there is an min length error in the name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - Ensure that the min length error message is retained until the user enters the third character", async () => {
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test05 - As soon as the user enters the third character error message displayed for minimum length has to disappear", async () => {
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ensure that the add button is disabled", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });


  
});