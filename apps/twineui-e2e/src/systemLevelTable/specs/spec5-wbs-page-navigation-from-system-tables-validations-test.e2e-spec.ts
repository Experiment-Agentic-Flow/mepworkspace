import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostTypeTablePage } from "../../costTypeTable/pages/cost-type-table.page";
import { browser, protractor } from "protractor";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const wbsItemsPage = new WBSItemsPage();

const jsonSystemLevelTableData = require('../testData/data.json');

describe("Navigate to a WBS from System Tables", async () => {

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

  it("Test01 - Clicking a WBS submenu should take the user to the respective WBS page", async () => {
    await systemLevelTablePage.clickAWBSTable(jsonSystemLevelTableData.sampleData.wbses[0]);
    await browserWaitUntilVisibilityOf(wbsItemsPage.bcrumbWBSTableName, SystemLevelTablePage.timeout);
    expect(await wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toEqual(jsonSystemLevelTableData.sampleData.wbses[0].toString().toUpperCase());
  });

  it("Test02 - WBS header row should remain to be in the expanded state upon navigating back to the System Level Table page from the WBS page by clicking on the WBS breadcrumb", async () => {
    await wbsItemsPage.clickBreadcrumb();
    expect(await systemLevelTablePage.isWBSRowExpanded()).toBe(true);
  });

  it("Test03 - Cost Types header row should be in the collapsed state upon navigating back to the System Level Table page from the WBS page by clicking on the WBS breadcrumb", async () => {
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(false);
  });

  it("Test04 - Units header row should be in the collapsed state upon navigating back to the System Level Table page from the WBS page by clicking on the WBS breadcrumb", async () => {
    expect(await systemLevelTablePage.isUnitsRowExpanded()).toBe(false);
  });

  it("Test05 - The WBS submenu from which the user navigated from should have the tab focus upon navigating back to the System Level Table page by clicking on the Cost Types breadcrumb", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await browserWaitUntilVisibilityOf(wbsItemsPage.bcrumbWBSTableName, SystemLevelTablePage.timeout);
    expect(await wbsItemsPage.getWBSTableNameFromTheBreadcrumb()).toEqual(jsonSystemLevelTableData.sampleData.wbses[0].toString().toUpperCase());
  });

  it("Test06 - Expanding the Cost Types header row should not collapse the WBS header row which is in the expanded state", async () => {
    await wbsItemsPage.clickBreadcrumb();
    await systemLevelTablePage.expandCostTypes();
    expect(await systemLevelTablePage.isWBSRowExpanded()).toBe(true);
  });

  it("Test07 - Expanding the Units header row should not collapse the WBS header row which is in the expanded state", async () => {
    await systemLevelTablePage.expandUnits();
    expect(await systemLevelTablePage.isAWBSSubmenuDisplayed(jsonSystemLevelTableData.sampleData.wbses[0])).toBe(true);
  });
});