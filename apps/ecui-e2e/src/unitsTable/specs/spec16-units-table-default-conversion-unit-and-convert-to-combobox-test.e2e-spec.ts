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
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[1], jsonUnitsTableData.expectedText.system[1]);
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[1], jsonUnitsTableData.expectedText.system[0]);
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.getUnitTypeSelectedValue();
    await unitsTablePage.getUnitSystemSelectedValue();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - On changing the type to any of the following values like Area, Length, Volume and Weight should display units of respective type but opposite system in the default conversion unit drop-down suggestions", async () => {
    await unitsTablePage.getListOfUnitOfGivenTypeButOppositeSystem(UnitsTableGlobals.selectedUnitType.toString(), UnitsTableGlobals.selectedUnitSystem.toString());
    await unitsTablePage.clickDefaultConversionUnitCombobox();
    expect(await unitsTablePage.getDefaultConversionUnitDropDownListItems()).toEqual(UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem);
  });

  it("Test02 - The user should be allowed to change the default conversion unit value only when the respective unit of measure is is not in use in another UOM", async () => {
    await unitsTablePage.selectDefaultConversionUnit(UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem[1]);
    expect(await unitsTablePage.getDefaultConversionUnitSelectedValue()).not.toBe(UnitsTableGlobals.listOfUnitsOfGivenTypeButOppositeSystem[0]);
  });

  it("Test03 - Convert To drop-down should display all the possible convert to values of the same type (Combination of both US Customary and Metric)", async () => {
    await unitsTablePage.getTheListOfUnitsOfGivenType(UnitsTableGlobals.selectedUnitType.toString());
    await unitsTablePage.clickConvertToCombobox();
    expect(await unitsTablePage.getConvertToDropDownListItems()).toEqual(UnitsTableGlobals.listOfUnitsOfGivenType);
  });

  it("Test04 - Convert from value of a unit should not be displayed as a suggestion in the respective unit's convert to drop-down", async () => {
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 1);
    expect(await unitsTablePage.getConvertToDropDownListItems()).not.toContain(UnitsTableGlobals.unit);
  });

  it("Test05 - The user should be allowed to change the convert to value only when the respective unit of measure is is not in use in another UOM", async () => {
    await unitsTablePage.clickConvertToCombobox();
    await unitsTablePage.selectConvertToUnit(UnitsTableGlobals.listOfUnitsOfGivenType[1]);
    expect(await unitsTablePage.getConvertToSelectedValue()).not.toBe(UnitsTableGlobals.listOfUnitsOfGivenType[0]);
  });

  it("Test06 - Default conversion unit dropdown of a UOM should listen to the changes made to the unit field of another UOM which is of same type but opposite system", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.clickDefaultConversionUnitCombobox();
    expect(await unitsTablePage.getDefaultConversionUnitDropDownListItems()).toContain(UnitsTableGlobals.unit);
  });

  it("Test07 - Convert to unit dropdown of a UOM should listen to the changes made to the unit field of another UOM which is of same type", async () => {
    await unitsTablePage.clickConvertToCombobox();
    expect(await unitsTablePage.getConvertToDropDownListItems()).toContain(UnitsTableGlobals.unit);
  });

  it("Test08 - Default conversion unit drop-down of a UOM should get updated when the user adds another new unit of same type but opposite system", async () => {
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[2], jsonUnitsTableData.expectedText.system[1]);
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.getDefaultConversionUnitDropDownListItems()).toContain(UnitsTableGlobals.unit);
  });

  it("Test09 - Convert to drop-down of a UOM should get updated when the user adds another new unit of same type", async () => {
    expect(await unitsTablePage.getConvertToDropDownListItems()).toContain(UnitsTableGlobals.unit);
  });

});