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

describe("Cannot delete unit modal validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[1], jsonUnitsTableData.expectedText.system[1]);
    await unitsTablePage.addNewUnitWithDesiredTypeAndSystem(generateUniqueName(4), jsonUnitsTableData.expectedText.unitType[1], jsonUnitsTableData.expectedText.system[0]);
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 2);
    await unitsTablePage.selectDefaultConversionUnit(UnitsTableGlobals.unit);
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 2);
  });

  afterAll(async () => {
    await unitsTablePage.clickOkButtonOnCantDeleteUnitDialog();
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the title of Cannot Delete Unit prompt", async () => {
    expect(await unitsTablePage.getCantDeleteUnitDialogTitle()).toBe(jsonUnitsTableData.cannotDeleteUnit.title);
  });
  
  it("Test02 - Verify the description of Cannot Delete Unit prompt", async () => {
    expect(await unitsTablePage.getCantDeleteUnitDialogDescription()).toBe(jsonUnitsTableData.cannotDeleteUnit.description);
  });

});