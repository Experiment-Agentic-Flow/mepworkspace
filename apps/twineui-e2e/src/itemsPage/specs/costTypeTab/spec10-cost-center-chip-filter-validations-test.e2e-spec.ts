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

describe("cost center chip filter validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenter();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should be able to select all the cost categories", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.assignUnAssignAllCostCategories();
    await browser.sleep(2000);
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });



  it("Test02 - Verify the description part 1 of cost type tab when there are no cost centers selected", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.getCostTabDescription(0)).toBe(jsonItems.costTypeTab.noCostCenterAssignedDesc1);
  });

  it("Test03 - Verify the description part 2 of cost type tab when there are no cost centers selected", async () => {
    expect(await itemsPage.getCostTabDescription(1)).toBe(jsonItems.costTypeTab.noCostCenterAssignedDesc2);
  });

  // Move Test 2 and Test 3 to cost center container and cost type tab default setup test

  it("Test04 - Upon selecting back the cost center chip, cost type field placeholder should disappear", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.isNoCostFieldsDisplayed(0)).toBe(false);
  });

  // Remove this spec file

});