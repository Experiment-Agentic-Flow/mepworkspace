import { async } from "q";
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
const jsonCommon = require('../../common/testData/data.json');

describe("Unit field - Allowed characters check", () => {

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

  it("Test01 - The unit should accept alphanumeric characters", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, generateUniqueName(15, "alphanumericCharacters"));
    expect(await unitsTablePage.isUnitFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The unit must begin with a non-number", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, generateUniqueName(1, "numeric"));
    expect(await unitsTablePage.isUnitFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the error string displayed in the unit field when the user enters the first character of an unit as a number", async () => {
    expect(await unitsTablePage.getUnitFieldErrorString()).toBe(jsonUnitsTableData.errorString.unitBeginWithNonNumber);
  });

  it("Test04 - Add button should be in the disabled state when the user enters an unsupported character into the unit field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should not be allowed to edit other units of measure when the user enters an unsupported character into the unit field", async () => {
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test06 - The user should be allowed to edit other fields in a unit of measure when the user enters an unsupported character into the unit field", async () => {
    const alias = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1, alias);
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });

  it("Test07 - The unit should not accept unsupported special characters", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, jsonUnitsTableData.userInput.unsupportedSpecialCharacters);
    expect(await unitsTablePage.isUnitFieldBorderBottomRed()).toBe(true);
  });

  it("Test08 - Verify the  unsupported special characters error message displayed in the unit field", async () => {
    expect(await unitsTablePage.getUnitFieldErrorString()).toBe(jsonUnitsTableData.errorString.unsupportedCharactersUnit);
  });

  it("Test09 - The unit should accept some of the specified special characters", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, jsonUnitsTableData.userInput.supportedSpecialCharacters1);
    expect(await unitsTablePage.isUnitFieldBorderBottomBlue()).toBe(true);
  });

  it("Test10 - Ensure that the add button is enabled once the user rectifies the unsupported character error in the unit field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test11 - The user should be able to edit other units of measure once the user rectifies the unsupported character error in the unit field", async () => {
    const alias = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 2, 1, alias);
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });

  it("Test12 - The unit should accept backslash and double quotation", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, jsonUnitsTableData.userInput.supportedSpecialCharacters2);
    expect(await unitsTablePage.isUnitFieldBorderBottomBlue()).toBe(true);
  });

  it("Test13 - Leading and trailing spaces entered into the unit field should get trimmed on focus out", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 1)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });
});