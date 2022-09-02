import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const alias = generateUniqueName(2);

describe("Aliases fundamental checks", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnit();
    await unitsTablePage.getUnitRowsCount();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Aliases field can be blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - The user should be allowed to have multiple aliases separated by a comma for a unit", async () => {
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 3);
    expect(await UnitsTableGlobals.aliases.length).toEqual(3);
  });

  it("Test03 - On focus out, each alias should be separated by a comma and a space in the UI", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(UnitsTableGlobals.unitRowsCount - 1);
    expect(await UnitsTableGlobals.aliasesForAUnitOfMeasure.match(/, /g).length).toEqual(2);
  });

  it("Test04 - Space entered in between an alias should be trimmed on focus out", async () => {
    const aliasInput = await alias + " " + alias;
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1, aliasInput);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(UnitsTableGlobals.unitRowsCount - 1);
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias + alias);
  });

  it("Test05 - Comma separated blank spaces entered into the alias field should be trimmed on focus out", async () => {
    await unitsTablePage.clearTheAliasesField(UnitsTableGlobals.unitRowsCount - 1);
    await browser.driver.switchTo().activeElement().sendKeys(" , , , ", protractor.Key.TAB);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(UnitsTableGlobals.unitRowsCount - 1);
    expect(await UnitsTableGlobals.aliasesForAUnitOfMeasure).toBe('');
  });

});