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

describe("Convert From section", () => {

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

  it("Test01 - Convert from numeric input field accepts values greater than 0", async () => {
    const value: number = await Number.parseInt(generateUniqueName(2, "numeric"));
    await unitsTablePage.editConvertFromNumericValue(value);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.getConvertFromNumericValueOfAUnit()).toEqual(value);
  });

  it("Test02 - Convert from numeric input field accepts decimal value", async () => {
    const value: number = await generateRandomDecimalValue(100);
    await unitsTablePage.editConvertFromNumericValue(value);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.getConvertFromNumericValueOfAUnit()).toEqual(value);
  });

  it("Test03 - Upon clearing the convert from value no error message should be displayed", async () => {
    await unitsTablePage.clearConvertFromNumericValue();
    expect(await unitsTablePage.isConvertFromNumericFieldBorderBottomBlue()).toBe(true);
  });

  it("Test04 - Convert from numeric field should retain its default value even after the user clears the value and tabs out of it", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.getConvertFromNumericValueOfAUnit()).toEqual(1);
  });

  it("Test05 - Convert from value should revert back to 1 when the user enters 0 and tabs out of it", async () => {
    await unitsTablePage.editConvertFromNumericValue(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.getConvertFromNumericValueOfAUnit()).toEqual(1);
  });

  it("Test06 - Convert from field should be populated with the value entered into the unit field", async () => {
    expect(await unitsTablePage.getConvertFromUnitValue()).toBe(UnitsTableGlobals.unit);
  });
});