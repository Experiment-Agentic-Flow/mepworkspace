import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonCommon = require('../../common/testData/data.json');

describe("Unit description max length check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.addNewUnit();
    await unitsTablePage.getUnitRowsCount();
  });

  afterAll(async () => {
    await unitsTablePage.deleteAllUserDefinedUnits();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Unit description field has to accept upto 35 characters", async () => {
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, generateUniqueName(35));
    expect(await unitsTablePage.isUnitDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Unit field must be no more than 35 characters long", async () => {
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, generateUniqueName(45));
    expect(await unitsTablePage.isUnitDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string displayed in the description field", async () => {
    expect(await unitsTablePage.getUnitDescriptionFieldErrorString()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test04 - Add button should be in the disabled state when there is a max length error in the description field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - The user should not be allowed to edit other units of measure when there is a max length error in the description field", async () => {
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test06 - The user should be allowed to edit other fields in a unit of measure which has max length error in the description field", async () => {
    const alias = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, 1, alias);
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });

  it("Test07 - On clearing the 36th character, max length error message displayed in the description field has to disappear", async () => {
    await unitsTablePage.clickDescriptionField(UnitsTableGlobals.unitRowsCount - 1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(unitsTablePage.isUnitDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Ensure that the add button is enabled once the user rectifies the max length error in the description field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test09 - The user should be able to edit other units of measure once the user rectifies the max length error in the description field", async () => {
    const alias = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 2, 1, alias);
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });
})
