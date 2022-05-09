import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonUnitsTableData = require('../testData/data.json');

describe("Aliases allowed characters check", () => {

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

  it("Test01 - The aliases should accept alphanumeric characters", async () => {
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1, generateUniqueName(15, "alphanumericCharacters"));
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The aliases must begin with a non-number", async () => {
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1);
    await browser.driver.switchTo().activeElement().sendKeys(", " + generateUniqueName(1, "numeric"));
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the error string displayed in the aliases field when the user enters the first character of an alias as a number", async () => {
    expect(await unitsTablePage.getAliasesFieldErrorString()).toBe(jsonUnitsTableData.errorString.aliasBeginWithNonNumber);
  });

  it("Test04 - Add button should be in the disabled state when the user enters an unsupported character into the aliases field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should not be allowed to edit other units of measure when the user enters an unsupported character into the aliases field", async () => {
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test06 - The user should be allowed to edit other fields in a unit of measure when the user enters an unsupported character into the aliases field", async () => {
    const description = await generateUniqueName(4);
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, description);
    expect(await UnitsTableGlobals.unitDescription).toBe(description);
  });

  it("Test07 - The aliases field should not accept unsupported special characters", async () => {
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1);
    await browser.driver.switchTo().activeElement().sendKeys(", " + jsonUnitsTableData.userInput.unsupportedSpecialCharacters);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - Verify the  unsupported special characters error message displayed in the aliases field", async () => {
    expect(await unitsTablePage.getAliasesFieldErrorString()).toBe(jsonUnitsTableData.errorString.unsupportedCharactersAlias);
  });

  it("Test09 - The aliases should accept some of the specified special characters", async () => {
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, jsonUnitsTableData.userInput.supportedSpecialCharacters1);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(true);
  });

  it("Test10 - Ensure that the add button is enabled once the user rectifies the unsupported character error in the aliases field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test11 - The user should be able to edit other units of measure once the user rectifies the unsupported character error in the aliases field", async () => {
    const description = await generateUniqueName(4);
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 2, description);
    expect(await UnitsTableGlobals.unitDescription).toBe(description);
  });

  it("Test12 - The alias should accept backslash and double quotation", async () => {
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, jsonUnitsTableData.userInput.supportedSpecialCharacters2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(true);
  });

  it("Test13 - Leading and trailing spaces entered into the aliases field should get trimmed on focus out", async () => {
    const alias = generateUniqueName(4)
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1, " " + alias + " ");
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(UnitsTableGlobals.unitRowsCount - 1)
    expect(UnitsTableGlobals.aliases[0]).toBe(alias);
  });
});