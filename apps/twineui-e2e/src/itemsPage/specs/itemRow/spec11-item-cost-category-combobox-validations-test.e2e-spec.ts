import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { browser, protractor, Browser } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CostTypeTablePage } from "../../../costTypeTable/pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CostTypeTableGlobals } from "../../../globals/cost-type-table-global";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToAnyOfTheSLTUtil } from "../../../systemLevelTable/utils/navigation-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

describe("Cost category dropdown field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.getCostCategoryNameList();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking on cost category combobox should display the dropbox", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    expect(await itemsPage.isCostCategoryComboboxListDisplayed(0)).toBe(true);
  });

  it("Test02 - Make sure all the cost category dropdown list items match the ones in the cost type table", async () => {
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems).toEqual(CostTypeTableGlobals.costCategoryNameList);
  });

  it("Test03 - The user should be able to select all the cost categories", async () => {
    await itemsPage.assignUnAssignAllCostCategories();
    await browser.sleep(2000);
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test04 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected", async () => {
    expect(await itemsPage.getCostCategoryLabelTexts()).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test05 - The user should be able to deselect all the cost categories", async () => {
    await itemsPage.unAssignAllCostCategories();
    await browser.sleep(2000);
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(['']);
  });

  it("Test06 - No cost fields hint has to be displayed when there are no cost categories assigned to an item", async () => {
    expect(await itemsPage.isNoCostFieldsDisplayed(0)).toBe(true);
  });
  
});