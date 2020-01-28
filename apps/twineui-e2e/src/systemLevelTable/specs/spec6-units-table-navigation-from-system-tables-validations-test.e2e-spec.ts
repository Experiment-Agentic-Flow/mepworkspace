import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { async } from "q";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostTypeTablePage } from "../../costTypeTable/pages/cost-type-table.page";
import { protractor, browser } from "protractor";
import { UnitsTablePage } from "../../unitsTable/pages/units-table.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const unitsTablePage = new UnitsTablePage();

const jsonUnitsTableData = require('../../unitsTable/testData/data.json');

describe("Units Table navigation from System Tables", () => {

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

  it("Test01 - Clicking the Units submenu should take the user to the Units Table page", async () => {
    await systemLevelTablePage.clickUnitsTable();
    await browserWaitUntilVisibilityOf(unitsTablePage.bcrumbUnitsTableName, SystemLevelTablePage.timeout);
    expect(await unitsTablePage.getUnitsTableNameFromTheBreadcrumb()).toBe(jsonUnitsTableData.expectedText.breadcrumbUnitsTableText);
  });

  it("Test02 - Units header row should remain to be in the expanded state upon navigating back to the System Level Table page from the Units page by clicking on the Units breadcrumb", async () => {
    await unitsTablePage.clickBreadcrumb();
    expect(await systemLevelTablePage.isUnitsRowExpanded()).toBe(true);
  });

  it("Test03 - WBS header row should be in the collapsed state upon navigating back to the System Level Table page from the Units page by clicking on the Units breadcrumb", async () => {
    expect(await systemLevelTablePage.isWBSRowExpanded()).toBe(false);
  });

  it("Test04 - Cost Types header row should be in the collapsed state upon navigating back to the System Level Table page from the Units page by clicking on the Units breadcrumb", async () => {
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(false);
  });

  it("Test05 - Units Table submenu should have the tab focus upon navigating back to the System Level Table page from the Units page by clicking on the Units breadcrumb", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await browserWaitUntilVisibilityOf(unitsTablePage.bcrumbUnitsTableName, SystemLevelTablePage.timeout);
    expect(await unitsTablePage.getUnitsTableNameFromTheBreadcrumb()).toBe(jsonUnitsTableData.expectedText.breadcrumbUnitsTableText);
  });

  it("Test06 - Expanding the WBS header row should not collapse the Units header row which is in the expanded state", async () => {
    await unitsTablePage.clickBreadcrumb();
    await systemLevelTablePage.expandWBS();
    expect(await systemLevelTablePage.isUnitsRowExpanded()).toBe(true);
  });

  it("Test07 - Expanding the Cost Types header row should not collapse the Units header row which is in the expanded state", async () => {
    await systemLevelTablePage.expandCostTypes();
    expect(await systemLevelTablePage.isUnitsTableSubmenuDisplayed()).toBe(true);
  });
});