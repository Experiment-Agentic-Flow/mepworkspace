import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../pages/units-table.page";
import { pageScrollTop } from "../../common/utils/page-scroll-helper.util";
import { browser } from "protractor";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonUnitsTableData = require('../testData/data.json');

describe("Add new unit button", () => {

    beforeAll(async () => {
      await loginIfUserIsNotAlreadyLoggedIn();
      await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    });

    afterAll(async () => {
      await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Clicking on the add button should add a new unit row", async () => {
      await unitsTablePage.clickAddButton();
      expect(await unitsTablePage.isANewUnitRowAdded()).toBe(true);
    });

    it("Test02 - The default cursor focus should be on the unit field when the user clicks the Add button", async () => {
      expect(await unitsTablePage.isUndefinedUnitFieldBorderBottomBlue()).toBe(true);
    });

    it("Test03 - The newly added unit row should be in the expanded state", async () => {
      await unitsTablePage.getUnitRowsCount();
      expect(await unitsTablePage.isAUnitRowExpanded(UnitsTableGlobals.unitRowsCount - 1)).toBe(true);
    });

    it("Test04 - Default type should be count for the newly added unit row", async () => {
      expect(await unitsTablePage.getUndefinedUnitTypeSelectedValue()).toBe(jsonUnitsTableData.expectedText.unitType[0]);
    });

    it("Test05 - System combo-box should be in the disabled state for the newly added unit row", async () => {
      expect(await unitsTablePage.isUndefinedUnitSystemComboboxEnabled()).toBe(false);
    });

    it("Test06 - System combo-box should have none as its default value for the newly added unit row", async () => {
      expect(await unitsTablePage.getUndefinedUnitSystemSelectedValue()).toBe(jsonUnitsTableData.expectedText.systemNone);
    });

    it("Test07 - Default conversion unit should be in the disabled state for the newly added unit row", async () => {
      expect(await unitsTablePage.isDefaultConversionUnitComboboxUndefinedEnabled()).toBe(false);
    });

    it("Test08 - Default conversion unit should be blank for the newly added unit row", async () => {
      expect(await unitsTablePage.getDefaultConversionUnitUndefinedSelectedValue()).toBe('');
    });

    it("Test09 - Convert From numeric field should be pre-populated with the value 1 for the newly added unit row", async () => {
      expect(await unitsTablePage.getConvertFromNumericValueOfAnUndefinedUnit()).toEqual(1);
    });

    it("Test10 - Convert to text field should be pre-populated with the integer value 1 for the newly added unit row", async () => {
      expect(await unitsTablePage.getConvertToNumericValueOfAnUndefinedUnit()).toEqual(1);
    });

    it("Test11 - Convert from text input field should be in the disabled state", async () => {
      expect(await unitsTablePage.isConvertFromUnitEnabled()).toBe(false);
    });

    it("Test12 - Convert from text input field should be blank for the newly added unit row", async () => {
      expect(await unitsTablePage.getConvertFromUnitValue()).toBe('');
    });

    it("Test13 - Without defining the newly added unit row user should not be allowed to add another new unit", async () => {
      expect(await unitsTablePage.isAddButtonEnabled()).toBe(false);
    });
});