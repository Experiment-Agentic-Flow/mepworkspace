import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../../wbsCreationWizard/pages/wbs-creation.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { SLTGlobals } from "../../globals/system-level-table-global";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Duplicate cost category name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.getTheNameOfAnyExistingCostCategoryName();
    await costTypeTablePage.clickOnAddButton();
    
  });

  afterAll(async () => {
    await costTypeTablePage.deleteUndefinedRow();
    const leftNavigationPage = new LeftNavigationPage();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate WBS name error message is not displayed until the user tabs out of the name field", async () => {
    // await browser.sleep(3000);
    await costTypeTablePage.enterCostCategoryName(CostTypeTableGlobals.anyExistingCostCategoryName);
    expect(await costTypeTablePage.isExistingCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isExistingCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the cost category duplicate error string", async () => {
    expect(await costTypeTablePage.getNameErrorString()).toBe(jsonCostTypeTableData.errorString.duplicateCostCategoryName);
  });

  it("Test04 - ADD button should be in the disabled state when there is a duplicate name error", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - Cost category name should be case insensitive", async () => {
    await costTypeTablePage.editCostCategoryName(CostTypeTableGlobals.anyExistingCostCategoryName.toLocaleUpperCase());
    expect(await costTypeTablePage.isExistingCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - Duplicate error message for cost category field should disappear once the user rectifies the error", async () => {
    await costTypeTablePage.enterUniqueCostCategoryName();
    expect(await costTypeTablePage.isExistingCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Ensure that the ADD button is enabled once the user rectifies the duplicate name error", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

});