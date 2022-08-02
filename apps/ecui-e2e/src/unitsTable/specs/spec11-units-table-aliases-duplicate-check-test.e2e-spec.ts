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

describe("Aliases duplicate check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.getUnitText(0);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(0);
    await unitsTablePage.addNewUnit();
    await unitsTablePage.getUnitRowsCount();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate alias error message is not displayed until the user tabs out of the aliases field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(UnitsTableGlobals.aliases[0]);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The duplicate check has to be made as soon as the user tabs out of the aliases field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate alias error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.getAliasesFieldErrorString()).toBe(jsonUnitsTableData.errorString.duplicateAlias);
  });

  it("Test04 - Add button should be in the disabled state when there is a duplicate alias error message in the aliases field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should not be allowed to edit other units of measure when there is a duplicate alias error message in the aliases field", async () => {
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test06 - The user should be allowed to edit other fields in a unit of measure when there is a duplicate alias error message in the aliases field", async () => {
    const description = await generateUniqueName(4);
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, description);
    expect(await UnitsTableGlobals.unitDescription).toBe(description);
  });

  it("Test07 - An alias for a unit of measure cannot be the same as the unit of a different unit of measure", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await browser.driver.switchTo().activeElement().sendKeys(UnitsTableGlobals.unit, protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - Verify the alias is already defined as a unit error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.getAliasesFieldErrorString()).toBe(jsonUnitsTableData.errorString.aliasAlreadyDefinedAsAnUnit);
  });

  it("Test09 - For a unit of measure, unit and an alias cannot be the same", async () => {
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ARROW_RIGHT, "," + UnitsTableGlobals.unit);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test10 - The duplicate alias error message should reappear on focus out until the user removes all the duplicates", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_LEFT);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_RIGHT), protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test11 - Verify the alias is already defined as a unit error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.getAliasesFieldErrorString()).toBe(jsonUnitsTableData.errorString.aliasAlreadyDefinedAsAnUnit);
  });

  it("Test12 - Duplicate alias should get removed from the aliases field on focus out", async () => {
    const alias = generateUniqueName(4);
    await browser.driver.switchTo().activeElement().sendKeys(alias + "," + alias);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(UnitsTableGlobals.unitRowsCount - 1);
    expect(UnitsTableGlobals.aliasesForAUnitOfMeasure).toBe(alias);
  });

  it("Test13 - Ensure that the add button is enabled once the user rectifies the duplicate alias error", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test14 - The user should be able to edit other units of measure once the user rectifies the duplicate alias error", async () => {
    const description = await generateUniqueName(4);
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 2, description);
    expect(await UnitsTableGlobals.unitDescription).toBe(description);
  });
});