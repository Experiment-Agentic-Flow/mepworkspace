import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";
import { browser } from "protractor";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonUnitsTableData = require('../testData/data.json');

describe("Undo delete unit", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnit();
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 1);
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Snackbar should be displayed upon deleting a unit which is not in use in another unit of measure ", async () => { 
    await unitsTablePage.clickExpandCollapseIcon(UnitsTableGlobals.unitRowsCount - 1);
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 1);
    expect(await unitsTablePage.getDeleteSnackbarText()).toBe(jsonUnitsTableData.snackbarText.deleteUnit);
  });

  it("Test02 - Clicking UNDO button should retrieve back the deleted unit", async () => {
    await unitsTablePage.clickUndoOption();
    expect(await unitsTablePage.getUnitsNameList()).toContain(UnitsTableGlobals.unit.toLocaleLowerCase());
  });

  it("Test03 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await unitsTablePage.getUnitsNameList()).toContain(UnitsTableGlobals.unit.toLocaleLowerCase());
  });

});