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

const jsonUnitsTableData = require('../testData/data.json');

describe("Duplicate unit validations", async () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.getUnitText(0);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(0);
    await unitsTablePage.clickAddButton();
    await unitsTablePage.getUnitRowsCount();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate unit error message is not displayed until the user tabs out of the unit field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(UnitsTableGlobals.unit);
    expect(await unitsTablePage.isUndefinedUnitFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The duplicate check has to be made as soon as the user tabs out of the unit field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isUndefinedUnitFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate unit error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.getUndefinedUnitErrorString()).toBe(jsonUnitsTableData.errorString.duplicateUnit);
  });

  it("Test04 - Add button should be in the disabled state when there is a duplicate unit error message in the unit field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should not be allowed to edit other units of measure when there is a duplicate unit error message in a unit field", async () => {
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test06 - The unit which is already defined as an alias for another unit of measure is not allowed", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(UnitsTableGlobals.aliases[0], protractor.Key.TAB);
    expect(await unitsTablePage.isUndefinedUnitFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Verify the unit is already defined as an alias error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.getUndefinedUnitErrorString()).toBe(jsonUnitsTableData.errorString.unitAlreadyDefinedAsAnAlias + UnitsTableGlobals.unit);
  });

  it("Test08 - The unit field should be case sensitive- scenario 1", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(UnitsTableGlobals.unit.toLocaleUpperCase(), protractor.Key.TAB);
    expect(await unitsTablePage.getSnackbarText()).toBe(jsonUnitsTableData.snackbarText.addUnit);
  });

  it("Test09 - Ensure that the add button is enabled once the user rectifies the duplicate unit error", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test10 - The user should be able to edit other units of measure once the user rectifies the duplicate unit error", async () => {
    const alias = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 2, 1, alias);
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });

  it("Test11 - The unit field should be case sensitive - scenario 2", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount-1, UnitsTableGlobals.aliases[0].toLocaleUpperCase());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.isUnitFieldBorderBottomRed()).toBe(false);
  });
});