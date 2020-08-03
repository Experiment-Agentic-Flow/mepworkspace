import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";
import { browser, protractor } from "protractor";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonUnitsTableData = require('../testData/data.json');

describe("Edit unit which is being used as a default conversion unit in another UOM", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[1], jsonUnitsTableData.expectedText.system[1]);
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[1], jsonUnitsTableData.expectedText.system[0]);
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.selectDefaultConversionUnit(UnitsTableGlobals.unit);
  });

  afterEach(async () => {
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.expandAUnitRow(UnitsTableGlobals.unitRowsCount - 1);
    await unitsTablePage.selectUnitType(jsonUnitsTableData.expectedText.unitType[1]);
    await unitsTablePage.selectDefaultConversionUnit(UnitsTableGlobals.unit);
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should not be allowed to edit a unit other than the aliases and description fields when it is being used as a default conversion unit in another UOM", async () => {
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAllTheFieldsExceptForAliasAndDesDisabledForAUnit()).toBe(true);
  });

  it("Test02 - Upon changing the dependant unit's type the user should be allowed to edit the primary unit", async () => {
    await unitsTablePage.selectUnitType(jsonUnitsTableData.expectedText.unitType[2]);
    const unit = await generateUniqueName(4);
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 2, unit);
    expect(await UnitsTableGlobals.unit).toBe(unit);
  });

  it("Test03 - When a unit is being used only in the default conversion unit(but not as a convert to value) in another UOM, Changing the dependant unit's system makes the primary unit to be user-editable", async () => {
    await unitsTablePage.selectUnitSystem(jsonUnitsTableData.expectedText.system[1]);
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.selectUnitSystem(jsonUnitsTableData.expectedText.system[0]);
    expect(await unitsTablePage.getUnitSystemSelectedValue()).not.toBe(jsonUnitsTableData.expectedText.system[1]);
  });

  it("Test04 - When a unit is being used only in the default conversion unit(but not as a convert to value) in another UOM, Changing the dependant unit's default conversion unit value allows the user to edit the primary unit", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    const unit = await generateUniqueName(4);
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 2, unit);
    expect(await UnitsTableGlobals.unit).toBe(unit);
  });

});