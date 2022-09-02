import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";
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

  it("Test01 - Leading and trailing spaces entered into the description field should get trimmed on focus out", async () => {
    await unitsTablePage.enterNewDescription(UnitsTableGlobals.unitRowsCount - 1, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.getDescriptionFromAUnitOfMeasure(UnitsTableGlobals.unitRowsCount - 1)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });
  
  it("Test02 - Description field should accept alphanumeric characters", async () => {
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, generateUniqueName(35, "alphanumeric"));
    expect(await unitsTablePage.isUnitDescriptionFieldBorderBottomBlue()).toBe(true);
  });
  
  it("Test03 - Description field should accept all the special characters", async () => {
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, jsonCommon.textInput.specialCharacters);
    expect(await unitsTablePage.isUnitDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test04 - Description can be blank", async () => {
    await unitsTablePage.clearTheDescriptionField(UnitsTableGlobals.unitRowsCount - 1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isUnitDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it("Test05 - Duplicate descriptions are allowed", async () => {
    await unitsTablePage.getDescriptionFromAUnitOfMeasure(UnitsTableGlobals.unitRowsCount - 3);
    await unitsTablePage.editDescriptionField(UnitsTableGlobals.unitRowsCount - 1, UnitsTableGlobals.unitDescription);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.isUnitDescriptionFieldBorderBottomRed()).toBe(false);
  });

});