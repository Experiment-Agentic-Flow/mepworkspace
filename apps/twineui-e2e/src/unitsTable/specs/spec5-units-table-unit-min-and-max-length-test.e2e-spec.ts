import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Unit min and max length check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandUnits();
    await systemLevelTablePage.clickUnitsTable();
    await unitsTablePage.clickAddButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the unit field has no min length restrictions", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1), protractor.Key.TAB);
    await browser.sleep(5000);
    expect(await unitsTablePage.isUndefinedUnitDisplayed()).toBe(false);
  });

  it("Test02 - Unit field has to accept upto 15 characters", async () => {
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, generateUniqueName(15));
    expect(await unitsTablePage.isUnitFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Unit field must be no more than 15 characters long", async () => {
    await unitsTablePage.editUnitField(UnitsTableGlobals.unitRowsCount - 1, generateUniqueName(25));
    expect(await unitsTablePage.isUnitFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string displayed in the unit field", async () => {
    expect(await unitsTablePage.getUnitFieldErrorString()).toBe(jsonCommon.errorString.maxLength15char);
  });

  it("Test05 - Add button should be in the disabled state when there is a max length error in the unit field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test06 - The user should not be allowed to edit other units of measure when there is a max length error in a unit field", async () => {
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test07 - The user should be allowed to edit other fields in a unit of measure which has max length error in the unit field", async () => {
    const aliases = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 1, aliases);
    expect(await UnitsTableGlobals.aliases).toBe(aliases);
  });

  it("Test08 - On clearing the 16th character max length error message has to disappear", async () => {
    await unitsTablePage.clickUnitField(UnitsTableGlobals.unitRowsCount - 1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(unitsTablePage.isUnitFieldBorderBottomBlue()).toBe(true);
  });

  it("Test09 - Ensure that the add button is enabled once the user rectifies the max length error in a unit field", async () => {
    expect(await unitsTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test10 - The user should be able to edit other units of measure once the user rectifies the max length error in a unit field", async () => {
    const aliases = await generateUniqueName(4);
    await unitsTablePage.editAliasesField(UnitsTableGlobals.unitRowsCount - 2, aliases);
    expect(await UnitsTableGlobals.aliases).toBe(aliases);
  });
})