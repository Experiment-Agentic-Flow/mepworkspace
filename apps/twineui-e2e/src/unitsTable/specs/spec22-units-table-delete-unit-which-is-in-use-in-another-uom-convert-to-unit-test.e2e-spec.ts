import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";
import { generateUniqueName, generateRandomDecimalValue } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonUnitsTableData = require('../testData/data.json');

describe("Edit unit which is being used as a convert to unit in another UOM", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandUnits();
    await systemLevelTablePage.clickUnitsTable();
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[2], jsonUnitsTableData.expectedText.system[1]);
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[2], jsonUnitsTableData.expectedText.system[0]);
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.selectConvertToUnit(UnitsTableGlobals.unit);
  });

  afterEach(async () => {
    await unitsTablePage.clickUndoOption();
    await unitsTablePage.selectUnitType(jsonUnitsTableData.expectedText.unitType[2]);
    await unitsTablePage.selectConvertToUnit(UnitsTableGlobals.unit);
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon changing the dependant unit's type the user should be allowed to delete the primary unit", async () => {
    await unitsTablePage.selectUnitType(jsonUnitsTableData.expectedText.unitType[1]);
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.getDeleteSnackbarText()).toBe(jsonUnitsTableData.snackbarText.deleteUnit);
  });

  it("Test02 - When a unit is being used only in the Convert To (but not as a default conversion unit) in another UOM, Changing the dependant unit's Convert To value allows the user to delete the primary unit", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.getDeleteSnackbarText()).toBe(jsonUnitsTableData.snackbarText.deleteUnit);
  });

});