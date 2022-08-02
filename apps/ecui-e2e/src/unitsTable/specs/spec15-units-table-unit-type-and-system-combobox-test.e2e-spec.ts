import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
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

describe("Unit type and system combobox and its impact on conversion section", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnit();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Unit type combobox should have static set of values", async () => {
    await unitsTablePage.clickUnitTypeCombobox();
    expect(await unitsTablePage.getUnitTypeDropDownListItems()).toEqual(jsonUnitsTableData.expectedText.unitType);
  });

  it("Test02 - The user should be allowed to change the unit type", async () => {
    await unitsTablePage.selectUnitType(jsonUnitsTableData.expectedText.unitType[1]);
    expect(await unitsTablePage.getUnitTypeSelectedValue()).not.toBe(jsonUnitsTableData.expectedText.unitType[0]);
  });

  it("Test03 - System drop-down defaults to US Customary upon changing the type from Count/Money/Time to other possible suggestions", async () => {
    expect(await unitsTablePage.getUnitSystemSelectedValue()).toBe(jsonUnitsTableData.expectedText.system[0]);
  });

  it("Test04 - On changing the type to Area/Length/Volume/Weight from Count/Money/Time, the Convert To drop-down should be populated with the first possible entry", async () => {
    await unitsTablePage.getTheListOfUnitsOfGivenType(UnitsTableGlobals.selectedUnitType.toString());
    expect(await unitsTablePage.getConvertToSelectedValue()).toBe(UnitsTableGlobals.listOfUnitsOfGivenType[0]);
  });

  it("Test05 - On changing the type to Area/Length/Volume/Weight from Count/Money/Time, the Default Conversion Unit drop-down should be populated with the first possible entry", async () => {
    await unitsTablePage.getListOfUnitOfGivenTypeButOppositeSystem(UnitsTableGlobals.selectedUnitType.toString(), UnitsTableGlobals.selectedUnitSystem.toString());
    expect(await unitsTablePage.getDefaultConversionUnitSelectedValue()).toBe(UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem[0]);
  });

  it("Test06 - System drop-down should display only US Customary and Metric upon selecting the types other than Count, Money and Time", async () => {
    await unitsTablePage.clickUnitSystemCombobox();
    expect(await unitsTablePage.getUnitSystemDropDownListItems()).toEqual(jsonUnitsTableData.expectedText.system);
  });

  it("Test07 - The user should be allowed to change the unit system", async () => {
    await unitsTablePage.selectUnitSystem(jsonUnitsTableData.expectedText.system[1]);
    expect(await unitsTablePage.getUnitSystemSelectedValue()).not.toBe(jsonUnitsTableData.expectedText.system[0]);
  });

  it("Test08 - Switching the types between Area, Length, Volume and Weight should not change the respective system value", async () => {
    await unitsTablePage.clickUnitTypeCombobox();
    await unitsTablePage.selectUnitType(jsonUnitsTableData.expectedText.unitType[2]);
    expect(await unitsTablePage.getUnitSystemSelectedValue()).toBe(jsonUnitsTableData.expectedText.system[1]);
  });

  it("Test09 - Switching the types between Area, Length, Volume and Weight should populate the Convert To drop-down with the appropriate entry", async () => {
    await unitsTablePage.getUnitTypeSelectedValue();
    await unitsTablePage.getTheListOfUnitsOfGivenType(UnitsTableGlobals.selectedUnitType.toString());
    expect(await unitsTablePage.getConvertToSelectedValue()).toBe(UnitsTableGlobals.listOfUnitsOfGivenType[0]);
  });

  it("Test10 - Switching the types between Area, Length, Volume and Weight should populate the Default Conversion Unit drop-down with the appropriate entry", async () => {
    await unitsTablePage.getListOfUnitOfGivenTypeButOppositeSystem(UnitsTableGlobals.selectedUnitType.toString(), UnitsTableGlobals.selectedUnitSystem.toString());
    expect(await unitsTablePage.getDefaultConversionUnitSelectedValue()).toBe(UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem[0]);
  });

  it("Test11 - System drop-down defaults to none upon changing the type back to Count/Money/Time", async () => {
    await unitsTablePage.clickUnitTypeCombobox();
    await unitsTablePage.selectUnitType(jsonUnitsTableData.expectedText.unitType[3]);
    expect(await unitsTablePage.getUnitSystemInDisabledStateSelectedValue()).toBe(jsonUnitsTableData.expectedText.systemNone);
  });
  
  it("Test12 - System drop-down has to be disabled upon changing the type back to Count/Money/Time", async () => {
    expect(await unitsTablePage.isUnitSystemComboboxEnabled()).toBe(false);
  });

  it("Test13 - Default Conversion Unit has to be disabled upon changing the type back to Count/Money/Time", async () => {
    expect(await unitsTablePage.isDefaultConversionUnitComboboxEnabled()).toBe(false);
  });

  it("Test14 - Previous valid entry has to be retained with the default conversion unit upon changing the type back to Count/Money/Time", async () => {
    expect(await unitsTablePage.getDefaultConversionUnitInDisabledStateSelectedValue()).toBe(UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem[0]);
  });

  it("Test15 - On changing the type back to Count/Money/Time, the Convert To drop-down should be populated with the appropriate entry", async () => {
    await unitsTablePage.getUnitTypeSelectedValue();
    await unitsTablePage.getTheListOfUnitsOfGivenType(UnitsTableGlobals.selectedUnitType.toString());
    expect(await unitsTablePage.getConvertToSelectedValue()).toBe(UnitsTableGlobals.listOfUnitsOfGivenType[0]);
  });
});