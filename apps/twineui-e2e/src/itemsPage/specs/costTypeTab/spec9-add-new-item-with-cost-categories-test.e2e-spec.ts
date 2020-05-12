import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const jsonItems = require('../../../itemsPage/testData/data.json');



describe("add new item with cost categories", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenter();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to add an item", async () => {
    await itemsPage.addItem(0);
    expect(await itemsPage.isAnItemRowExists(ItemsPageGlobals.itemCode)).toBe(true);
  });

  it("Test02 - Verify that the added item row is in the expanded state by default", async () => {
    expect(await itemsPage.isItemRowExpanded(0)).toBe(true);
  });

  it("Test03 - Cost type tab should be in selected state once the user enters an item code", async () => {
    expect(await itemsPage.isCostsTabSelected()).toBe(true);
  });

  it("Test04 - By default, the cost type tab should be blank even when the CL is created with cost center", async () => {
    expect(await itemsPage.isNoCostFieldsDisplayed(0)).toBe(true);
  });

  it("Test05 - The user should be able to select all the cost categories", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.assignUnAssignAllCostCategories();
    await browser.sleep(2000);
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test06 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected", async () => {
    expect(await itemsPage.getCostsTabFieldLabelTexts()).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });
});