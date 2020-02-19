import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { UnitsTablePage } from "../../unitsTable/pages/units-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { browser, protractor } from "protractor";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const jsonItems = require('../../itemsPage/testData/data.json');
const unitsTablePage = new UnitsTablePage();
const leftNavigationPage = new LeftNavigationPage();
const systemLevelTablePage = new SystemLevelTablePage();

describe("Units dropdown field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandUnits();
    await systemLevelTablePage.clickUnitsTable();
    await unitsTablePage.getUnitsList();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0);
  });

  afterAll(async () => {

  });

  it("Test01 - Make sure that the units field has a placeholder text when there are no untis assigned", async () => {
    expect(await itemsPage.getUnitsPlaceholderText(0)).toBe(jsonItems.expectedText.unitsPlaceholderText);
  });

  it("Test02 - Clicking on units combobox should display the dropbox", async () => {
    await itemsPage.clickUnitsCombobox(0);
    expect(await itemsPage.isUnitsComboboxListDisplayed(0)).toBe(true);
  });

  it("Test03 - Make sure all the unit dropdown list items match the ones in the units table", async () => {
    await itemsPage.getUnitsDropdownListItemTexts();
    expect(await ItemsPageGlobals.unitsDropdownListItems).toEqual(UnitsTableGlobals.unitsList);
  });
  
  it("Test04 - Verify whether user is able to assign an unit to the item", async () => {
    await itemsPage.assignAnUnit(0);
    await itemsPage.getUnitsComboBoxValue(0);
    expect(await ItemsPageGlobals.unitsDropdownListItems[0]).toEqual(ItemsPageGlobals.unitsComboboxValue);
  });

  it("Test05 - Verify whether the units combobox list filters based on the users input", async () => {
    await itemsPage.clearTheUnitsField(0);
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.unitsValidInput);
    await itemsPage.getUnitsDropdownListItemTexts();
    expect(await ItemsPageGlobals.unitsDropdownListItems).toContain(jsonItems.inputText.unitsValidInput);
  });

  it("Test06 - Verify the error message thrown when the user types in invalid data", async () => {
    await itemsPage.clearTheUnitsField(0);
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.itemUnitsInValid);
    expect(await itemsPage.getUnitsFieldErrorString()).toBe(jsonItems.errorString.unitsInValidInput);
  });
});