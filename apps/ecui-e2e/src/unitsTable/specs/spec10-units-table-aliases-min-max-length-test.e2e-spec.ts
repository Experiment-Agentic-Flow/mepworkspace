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

describe("Aliases minimum and maximum length check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnit(generateUniqueName(4));
    await unitsTablePage.getUnitRowsCount();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Each alias can be 15 characters long", async () => {
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1, generateUniqueName(15));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Each alias must be no more than 15 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1), protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string displayed in the aliases field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.getAliasesFieldErrorString()).toBe(jsonUnitsTableData.errorString.aliasMaxlength);
  });

  it("Test04 - Add button should be in the disabled state when there is a max length error in an aliases field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should not be allowed to edit other units of measure when there is a max length error in a unit field", async () => {
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test06 - The user should be allowed to edit other fields in a unit of measure which has max length error in the aliases field", async () => {
    const description = await generateUniqueName(4);
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, description);
    expect(await UnitsTableGlobals.unitDescription).toBe(description);
  });

  it("Test07 - On clearing the 16th character, max length error message displayed in the unit field has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(false);
  });

  it("Test08 - None of the aliases must be no more than 15 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT);
    await browser.driver.switchTo().activeElement().sendKeys("," + generateUniqueName(16) + "," + generateUniqueName(16));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test09 - Clearing the characters in an alias which is of the prescribed length should not remove the max length error message from the aliases field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_LEFT);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test10 - Max length error message displayed should not be removed from the alias field until each and every alias in the aliases field is trimmed to the prescribed length", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test11 - Max length error message should be removed from the alias field when none of the aliases are not more than 15 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_LEFT), protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_LEFT), protractor.Key.ARROW_RIGHT);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE, protractor.Key.TAB);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(false);
  });

  it("Test12 - Ensure that the add button is enabled once the user rectifies the max length error in the aliases field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test13 - The user should be able to edit other units of measure once the user rectifies the max length error in the aliases field", async () => {
    const alias = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 2, 1, alias);
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });
});