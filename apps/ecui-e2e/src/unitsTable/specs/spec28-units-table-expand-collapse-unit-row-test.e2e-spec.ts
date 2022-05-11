import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";
import { generateUniqueName, generateRandomDecimalValue } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

describe("Expand/Collapse validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnit();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Existing unit row in the expanded state should get collapsed upon adding another new unit by clicking on the add button", async () => {
    await unitsTablePage.clickAddButton();
    await unitsTablePage.getUnitRowsCount();
    expect(await unitsTablePage.isAUnitRowExpanded(UnitsTableGlobals.unitRowsCount - 2)).toBe(false);
  });

  it("Test02 - User should be allowed to collapse the newly added unit row by clicking on the expand/collapse icon", async () => {
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 1);
    expect(await unitsTablePage.isAUnitRowExpanded(UnitsTableGlobals.unitRowsCount - 1)).toBe(false);
  });

  it("Test03 - User should be allowed to expand a unit of measure which has got the field data error in it", async () => {
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 1);
    expect(await unitsTablePage.isAUnitRowExpanded(UnitsTableGlobals.unitRowsCount - 1)).toBe(true);
  });

  it("Test04 - User should not be allowed to expand multiple units simultaneously", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
    await browser.sleep(5000);
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAUnitRowExpanded(UnitsTableGlobals.unitRowsCount - 1)).toBe(false);
  });

});