import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonUnitsTableData = require('../testData/data.json');

const alias = generateUniqueName(4);
const description = generateUniqueName(4);

describe("Validate base units", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the list of base units", async () => {
    expect(await unitsTablePage.getListOfBaseUnits()).toEqual(jsonUnitsTableData.expectedText.baseUnits);
  });

  it("Test02 - Aliases should be editable for base units", async () => {
    await unitsTablePage.clearTheAliasesField(0);
    await unitsTablePage.enterNewAliases(0, 1, alias);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(0)
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });

  it("Test03 - Make sure that the changes made to the aliases field of a base unit are saved on tab out", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await unitsTablePage.getAliasesFromAUnitOfMeasure(0)
    expect(await UnitsTableGlobals.aliases[0]).toBe(alias);
  });

  it("Test04 - The description should be editable for base units", async () => {
    await unitsTablePage.clearTheDescriptionField(4);
    await unitsTablePage.enterNewDescription(4, description);
    expect(await unitsTablePage.getDescriptionFromAUnitOfMeasure(4)).toBe(description);
  });

  it("Test05 - Make sure that the changes made to the description field of a base unit are saved on tab out", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await unitsTablePage.getDescriptionFromAUnitOfMeasure(4)).toBe(description);
  });

  it("Test06 - User should be allowed to expand a base unit by clicking on the expand/collapse icon", async () => {
    await unitsTablePage.clickExpandCollapseIcon(1);
    expect(await unitsTablePage.isAUnitRowExpanded(1)).toBe(true);
  });

  it("Test07 - Other than the Aliases and Description fields the rest all should be in the disabled state for a base unit", async () => {
    expect(await unitsTablePage.isAllTheFieldsExceptForAliasAndDesDisabledForAUnit()).toBe(true);
  });

  it("Test08 - User should be allowed to collapse a base unit by clicking on the expand/collapse icon", async () => {
    await unitsTablePage.clickExpandCollapseIcon(1);
    expect(await unitsTablePage.isAUnitRowExpanded(1)).toBe(false);
  });

});