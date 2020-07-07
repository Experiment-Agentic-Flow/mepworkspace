import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";
import { generateUniqueName, generateRandomDecimalValue } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonUnitsTableData = require('../testData/data.json');

describe("Cannot delete unit which is in use", () => {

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
    await unitsTablePage.clickOkButtonOnCantDeleteUnitDialog();
    await unitsTablePage.clickDefaultConversionUnitCombobox();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should not be allowed to delete a unit(both default and user-defined units) when it is being used as a default conversion unit in another UOM", async () => {
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isCantDeleteUnitDialogDisplayed()).toBe(true);
  });

  it("Test02 - The user should not be allowed to delete a unit(both default and user-defined units) when it is being used as a convert to unit in another UOM", async () => {
    await unitsTablePage.selectConvertToUnit(UnitsTableGlobals.unit);
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isCantDeleteUnitDialogDisplayed()).toBe(true);
  });

});