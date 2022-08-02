import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { browser, protractor } from "protractor";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const unitsTablePage = new UnitsTablePage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

describe("Add new unit", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to add a new unit to the units table by defining the unit field", async () => {
    const unit = await generateUniqueName(4);
    await unitsTablePage.addNewUnit(unit);
    await unitsTablePage.getUnitRowsCount();
    expect(await unitsTablePage.getUnitText(UnitsTableGlobals.unitRowsCount - 1)).toBe(unit);
  });

  it("Test02 - After defining the newly added unit the user should be allowed to edit other existing units of measure", async () => {
    const description = await generateUniqueName(4);
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 3, description);
    expect(await UnitsTableGlobals.unitDescription).toBe(description);
  });

  it("Test03 - After defining the newly added unit row the add button should be in the enabled state", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });
})