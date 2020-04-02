import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();

describe("Aliases case sensitive", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandUnits();
    await systemLevelTablePage.clickUnitsTable();
    await unitsTablePage.getUnitText(0);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(0);
    await unitsTablePage.addNewUnit();
    await unitsTablePage.getUnitRowsCount();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The alias field should be case sensitive - Scenario 1", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(UnitsTableGlobals.unit.toLocaleUpperCase(), protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - The alias field should be case sensitive- Scenario 2", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), UnitsTableGlobals.aliases[0].toLocaleUpperCase());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(false);
  });

});