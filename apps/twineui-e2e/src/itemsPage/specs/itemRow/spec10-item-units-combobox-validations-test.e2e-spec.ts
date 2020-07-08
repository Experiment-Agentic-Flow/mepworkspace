import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { UnitsTablePage } from "../../../unitsTable/pages/units-table.page";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { UnitsTableGlobals } from "../../../globals/units-table-globals";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { browser, protractor } from "protractor";
import { NavigateToAnyOfTheSLTUtil } from "../../../systemLevelTable/utils/navigation-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Units dropdown field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.getUnitsList();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking on units combobox should display the dropbox", async () => {
    await itemsPage.clickUnitsCombobox(0);
    expect(await itemsPage.isUnitsComboboxListDisplayed(0)).toBe(true);
  });

  it("Test02 - Make sure all the unit dropdown list items match the ones in the units table", async () => {
    await itemsPage.getUnitsDropdownListItemTexts();
    expect(await ItemsPageGlobals.unitsDropdownListItems).toEqual(UnitsTableGlobals.unitsList);
  });
  
  it("Test03 - The user should be able to assign an unit to the item", async () => {
    // await itemsPage.clickCLNameBreadCrumb();
    await itemsPage.assignAnUnit(0);
    expect(await itemsPage.getUnitsComboBoxValue(0)).toEqual(ItemsPageGlobals.unitsDropdownListItems[0]);
  });

  // it("Test04 - Verify whether the units combobox list filters based on the users input", async () => {
  //   await itemsPage.clearTheUnitsField(0);
  //   await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.unitsValidInput);
  //   await itemsPage.getUnitsDropdownListItemTexts();
  //   expect(await ItemsPageGlobals.unitsDropdownListItems).toContain(jsonItems.inputText.unitsValidInput);
  // });

  it("Test05 - Verify the error message thrown when the user types in invalid data", async () => {
    await itemsPage.clearTheUnitsField(0);
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.unitsInValidInput);
    expect(await itemsPage.getUnitsFieldErrorString()).toBe(jsonCommon.errorString.noMatchesFound);
  });

  // it("Test06 - Error message thrown should appear even when an item row is collapsed", async () => {
  //   await itemsPage.clickExpandCollapseIcon(0);
  //   expect(await itemsPage.getUnitsFieldErrorString()).toBe(jsonItems.errorString.unitsInValidInput);
  // });
});