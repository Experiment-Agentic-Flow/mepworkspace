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

describe("Delete unit which is not in use", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.clickAddButton();
  });

  beforeEach(async () => {
    await unitsTablePage.addNewUnitOnlyWhenAddButtonIsEnabled();
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 1);
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be allowed to delete a unit which is not yet defined", async () => {   
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 1);
    expect(await unitsTablePage.isUndefinedUnitDisplayed()).toBe(false);
  });

  it("Test02 - The user should be allow to delete a unit(both default and user-defined units) when it is not in use in another UOM", async () => {
    await unitsTablePage.clickMoreDeleteButton(UnitsTableGlobals.unitRowsCount - 1);
    await browser.sleep(5000);
    expect(await unitsTablePage.getUnitsNameList()).not.toContain(UnitsTableGlobals.unit.toLocaleLowerCase());
  });

});