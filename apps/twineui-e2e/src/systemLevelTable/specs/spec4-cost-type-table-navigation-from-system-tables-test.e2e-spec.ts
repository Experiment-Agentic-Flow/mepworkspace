import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { async } from "q";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { CostTypeTablePage } from "../../costTypeTable/pages/cost-type-table.page";
import { browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCostTypeTableData = require('../../costTypeTable/testData/data.json');

describe("Cost Type Table navigation from System Tables", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandUnits();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.expandCostTypes();

  });

  afterAll(async () => {
    await systemLevelTablePage.collapseCostTypes();
    await systemLevelTablePage.collapseWBS();
    await systemLevelTablePage.collapseUnits();
  });

  it("Test01 - Clicking the Cost Type Table submenu should take the user to the Cost Type Table page", async () => {
    await systemLevelTablePage.clickCostTypeTable();
    expect(await costTypeTablePage.getCostTypeTableNameFromBreadcrumb()).toBe(jsonCostTypeTableData.expectedText.breadcrumbCTTableName);
  });

  it("Test02 - Cost Types header row should remain to be in the expanded state upon navigating back to the System Level Table page from the Cost Type Table page by clicking on the Cost Types breadcrumb", async () => {
    await costTypeTablePage.clickBreadcrumb();
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(true);
  });

  it("Test03 - WBS header row should be in the collapsed state upon navigating back to the System Level Table page from the Cost Type Table page by clicking on the Cost Types breadcrumb", async () => {
    expect(await systemLevelTablePage.isWBSRowExpanded()).toBe(false);
  });

  it("Test04 - Units header row should be in the collapsed state upon navigating back to the System Level Table page from the Cost Type Table page by clicking on the Cost Types breadcrumb", async () => {
    expect(await systemLevelTablePage.isUnitsRowExpanded()).toBe(false);
  });

  it("Test05 - Cost Type Table submenu should have the tab focus upon navigating back to the System Level Table page from the Cost Type Table page by clicking on the Cost Types breadcrumb", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await costTypeTablePage.getCostTypeTableNameFromBreadcrumb()).toBe(jsonCostTypeTableData.expectedText.breadcrumbCTTableName);
  });

  it("Test06 - Expanding the WBS header row should not collapse the Cost Types header row which is in the expanded state", async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.expandWBS();
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(true);
  });

  it("Test07 - Expanding the Units header row should not collapse the Cost Types header row which is in the expanded state", async () => {
    await systemLevelTablePage.expandUnits();
    expect(await systemLevelTablePage.isCostTypeTableSubmenuDisplayed()).toBe(true);
  });
 
  it("Test05 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await systemLevelTablePage.isCostTypeTableSubmenuDisplayed()).toBe(false);
  });

});