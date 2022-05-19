import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonCommon = require('../../common/testData/data.json');

describe("Blank unit validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.clickAddButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should not be allowed to click away/tab out from the newly added unit field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isUndefinedUnitFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the required field error string displayed upon tabbing out of the unit field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await unitsTablePage.getUndefinedUnitErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - Without defining the newly added unit of measure the user should not be allowed to edit any of the existing units", async () => {
    await unitsTablePage.getUnitRowsCount();
    await unitsTablePage.clickAliasesField(UnitsTableGlobals.unitRowsCount - 2);
    expect(await unitsTablePage.isAnAliasesFieldBorderBottomBlue()).toBe(false);
  });

  it("Test04 - The newly added unit row should not be saved until the user defines the unit with a valid name", async () => {
    expect(await unitsTablePage.isUndefinedUnitDisplayed()).toBe(true);
  });

  it("Test06 - User should not be allowed to tab out of the unit field after entering a blank space into it", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(" ", protractor.Key.TAB);
    expect(await unitsTablePage.isUndefinedUnitFieldBorderBottomRed()).toBe(true);
  });
});